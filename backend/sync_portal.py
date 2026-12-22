"""
Portal Synchronization Engine
Merges seed verified jobs with newly scraped posts from Telegram,
deduplicates by advertisement/slug, updates verification status,
and writes directly to src/data/jobs.json and SQLite database.
"""

import html as html_lib
import json
import os
import re
import sys
import sqlite3
from datetime import date, datetime, timedelta, timezone

# Import collector
try:
    from telegram_collector import parse_channel_posts
except ImportError:
    from backend.telegram_collector import parse_channel_posts

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DATA_FILE = os.path.join(BASE_DIR, "src", "data", "jobs.json")
DB_FILE = os.path.join(BASE_DIR, "bharat_jobs.db")

# Import default curated jobs
from seed_database_jobs import CURATED_JOBS


def _clean_text(val: str) -> str:
    return html_lib.unescape(val) if isinstance(val, str) else val


def _is_official_domain(url: str) -> bool:
    if not url:
        return False
    low = url.lower()
    return not ("govtjobsalert.in" in low or "t.me/" in low or low.rstrip("/") == "https://india.gov.in")


def _is_pdf_url(url: str) -> bool:
    if not url:
        return False
    low = url.lower().split("?")[0].split("#")[0]
    return low.endswith(".pdf") or "files.govtjobsalert.in/" in url.lower()


_MONTHS = {
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
    "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7,
    "august": 8, "aug": 8, "september": 9, "sept": 9, "sep": 9,
    "october": 10, "oct": 10, "november": 11, "nov": 11, "december": 12, "dec": 12,
}


def _parse_last_date(raw: str):
    if not raw:
        return None
    found = []
    for y, m, d in re.findall(r"\b(\d{4})-(\d{1,2})-(\d{1,2})\b", raw):
        try:
            found.append(date(int(y), int(m), int(d)))
        except ValueError:
            pass
    for d, m, y in re.findall(r"\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b", raw):
        try:
            found.append(date(int(y), int(m), int(d)))
        except ValueError:
            pass
    for match in re.finditer(
        r"\b(\d{1,2})(?:\s*(?:,|and|or|-|to)\s*\d{1,2})*\s+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)\s+(\d{4})\b",
        raw,
        re.IGNORECASE,
    ):
        month = _MONTHS[match.group(2).lower()]
        year = int(match.group(3))
        for day_str in re.findall(r"\b\d{1,2}\b", match.group(0)):
            day = int(day_str)
            if 1 <= day <= 31:
                try:
                    found.append(date(year, month, day))
                except ValueError:
                    pass
    return max(found) if found else None


def _compute_status(last_date_str: str, fallback: str) -> str:
    if fallback == "CLOSED":
        return "CLOSED"
    parsed = _parse_last_date(last_date_str)
    if parsed is None:
        return fallback or "OPEN"
    today_ist = datetime.now(timezone(timedelta(hours=5, minutes=30))).date()
    diff = (parsed - today_ist).days
    if diff < 0:
        return "CLOSED"
    if diff <= 7:
        return "CLOSING_SOON"
    return "OPEN"


def _clean_job(job: dict) -> dict:
    cleaned = dict(job)
    for field in ("title", "short_title", "organization", "qualification_details", "salary_range", "salary_details", "last_date"):
        if cleaned.get(field):
            cleaned[field] = _clean_text(cleaned[field])
    if cleaned.get("title"):
        cleaned["title"] = re.sub(r"\s*Recruitment 2026$", lambda m: "" if "2026" in cleaned["title"][: len(cleaned["title"]) - len(m.group(0))] else m.group(0), cleaned["title"], flags=re.IGNORECASE)
    pdf = cleaned.get("official_notification_pdf") or ""
    if pdf and not _is_pdf_url(pdf):
        if not cleaned.get("official_apply_url"):
            cleaned["official_apply_url"] = pdf
        cleaned["official_notification_pdf"] = ""
    apply_url = cleaned.get("official_apply_url") or ""
    website = cleaned.get("official_website") or ""
    pdf_after = cleaned.get("official_notification_pdf") or ""
    has_official = _is_official_domain(apply_url) or _is_official_domain(website) or (_is_official_domain(pdf_after) and _is_pdf_url(pdf_after))
    cleaned["verification_status"] = "OFFICIALLY_VERIFIED" if has_official else "PENDING_VERIFICATION"
    cleaned["application_status"] = _compute_status(cleaned.get("last_date", ""), cleaned.get("application_status", "OPEN"))
    return cleaned


def _norm_id(job_id: str) -> str:
    return re.sub(r"-33$", "", job_id or "")


def run_sync(fetch_live_telegram: bool = True):
    print("=" * 60)
    print("Starting Bharat Job Alert Data Synchronization...")
    print(f"Timestamp: {datetime.now().isoformat()}")
    print("=" * 60)

    jobs_by_id = {}
    seen_post_ids = set()

    # 1. Load curated verified jobs first
    for job in CURATED_JOBS:
        cjob = _clean_job(job)
        jobs_by_id[_norm_id(cjob["id"])] = cjob
        if cjob.get("telegram_post_id"):
            seen_post_ids.add(str(cjob["telegram_post_id"]))

    # 2. Scrape Telegram channel if enabled (newest live posts take priority for fresh fields)
    if fetch_live_telegram:
        try:
            telegram_jobs = parse_channel_posts("Governments_Jobs_Sarkari_Naukri")
            new_count = 0
            for tj in telegram_jobs:
                ctj = _clean_job(tj)
                nid = _norm_id(ctj["id"])
                pid = str(ctj.get("telegram_post_id") or "")
                if nid not in jobs_by_id and (not pid or pid not in seen_post_ids):
                    jobs_by_id[nid] = ctj
                    if pid:
                        seen_post_ids.add(pid)
                    new_count += 1
                elif nid in jobs_by_id:
                    if ctj.get("telegram_source"):
                        jobs_by_id[nid]["telegram_source"] = ctj["telegram_source"]
                    if pid:
                        jobs_by_id[nid]["telegram_post_id"] = pid
                        seen_post_ids.add(pid)
                    if ctj.get("total_vacancies", 0) > jobs_by_id[nid].get("total_vacancies", 0):
                        jobs_by_id[nid]["total_vacancies"] = ctj["total_vacancies"]
                    if ctj.get("official_notification_pdf") and not jobs_by_id[nid].get("official_notification_pdf"):
                        jobs_by_id[nid]["official_notification_pdf"] = ctj["official_notification_pdf"]
            print(f"[Sync] Fetched {len(telegram_jobs)} from Telegram. {new_count} new postings added.")
        except Exception as e:
            print(f"[Sync] Failed to fetch live telegram: {e}")

    # 3. Merge existing src/data/jobs.json entries without duplicating post IDs
    if os.path.exists(SRC_DATA_FILE):
        try:
            with open(SRC_DATA_FILE, "r", encoding="utf-8") as f:
                existing = json.load(f)
                for item in existing:
                    citem = _clean_job(item)
                    nid = _norm_id(citem["id"])
                    pid = str(citem.get("telegram_post_id") or "")
                    if nid not in jobs_by_id and (not pid or pid not in seen_post_ids):
                        citem["id"] = nid
                        jobs_by_id[nid] = citem
                        if pid:
                            seen_post_ids.add(pid)
            print(f"[Sync] Merged historical jobs from {SRC_DATA_FILE}")
        except Exception as e:
            print(f"[Sync] Error reading existing jobs: {e}")

    final_jobs = list(jobs_by_id.values())

    # Sort jobs: Active (OPEN / CLOSING_SOON) first, then newest Telegram post ID, then vacancy count
    def _sort_key(j: dict):
        pid = str(j.get("telegram_post_id") or "")
        post_num = int(pid) if pid.isdigit() else 0
        return (j.get("application_status") == "CLOSED", -post_num, -int(j.get("total_vacancies") or 0))

    final_jobs.sort(key=_sort_key)

    # Save to JSON
    os.makedirs(os.path.dirname(SRC_DATA_FILE), exist_ok=True)
    with open(SRC_DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(final_jobs, f, indent=2, ensure_ascii=False)
    print(f"[Sync] Successfully wrote {len(final_jobs)} jobs to {SRC_DATA_FILE}")

    # Save to SQLite
    sync_to_sqlite(final_jobs, DB_FILE)
    print("=" * 60)
    print("Synchronization Completed Successfully!")
    print("=" * 60)
    return len(final_jobs)

def sync_to_sqlite(jobs, db_path):
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute("""
    CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        title TEXT,
        short_title TEXT,
        organization TEXT,
        org_code TEXT,
        category TEXT,
        state TEXT,
        all_india INTEGER,
        total_vacancies INTEGER,
        qualification_category TEXT,
        qualification_details TEXT,
        salary_range TEXT,
        salary_details TEXT,
        age_limit TEXT,
        application_fee TEXT,
        application_mode TEXT,
        start_date TEXT,
        last_date TEXT,
        exam_date TEXT,
        verification_status TEXT,
        application_status TEXT,
        official_website TEXT,
        official_notification_pdf TEXT,
        official_apply_url TEXT,
        telegram_source TEXT,
        telegram_post_id TEXT,
        selection_process TEXT,
        how_to_apply TEXT,
        tags TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    for j in jobs:
        cur.execute("""
        INSERT OR REPLACE INTO jobs (
            id, title, short_title, organization, org_code, category, state, all_india,
            total_vacancies, qualification_category, qualification_details, salary_range, salary_details,
            age_limit, application_fee, application_mode, start_date, last_date, exam_date,
            verification_status, application_status, official_website, official_notification_pdf,
            official_apply_url, telegram_source, telegram_post_id, selection_process, how_to_apply, tags
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            j.get("id"), j.get("title"), j.get("short_title", j.get("title")), j.get("organization"), j.get("org_code", "GOI"),
            j.get("category", "Central Govt"), j.get("state", "All India"), 1 if j.get("all_india", True) else 0,
            j.get("total_vacancies", 0), json.dumps(j.get("qualification_category", [])), j.get("qualification_details", ""),
            j.get("salary_range", ""), j.get("salary_details", ""), j.get("age_limit", ""), j.get("application_fee", ""),
            j.get("application_mode", "Online"), j.get("start_date", ""), j.get("last_date", ""), j.get("exam_date", ""),
            j.get("verification_status", "PENDING_VERIFICATION"), j.get("application_status", "OPEN"),
            j.get("official_website", ""), j.get("official_notification_pdf", ""), j.get("official_apply_url", ""),
            j.get("telegram_source", ""), j.get("telegram_post_id", ""), j.get("selection_process", ""),
            j.get("how_to_apply", ""), json.dumps(j.get("tags", []))
        ))

    conn.commit()
    conn.close()
    print(f"[Sync] SQLite database synchronized at {db_path}")

if __name__ == "__main__":
    run_sync()
