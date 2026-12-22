"""
Telegram Channel & Official Government Ingestion Engine
Channel Target: https://t.me/s/Governments_Jobs_Sarkari_Naukri
"""

import html as html_lib
import json
import os
import re
import urllib.request
import urllib.parse
from datetime import datetime
from typing import List, Dict, Optional, Any

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
}

SPAM_KEYWORDS = [
    "mantri mall", "mantrimall", "mantripro", "payment received", "referral",
    "prediction", "predtion", "earn money daily", "r_code", "game has shaken",
    "session sthir", "rummy", "color prediction", "crypto", "trading",
    "big payment", "goa game", "goa999", "withdrawal", "crypto_goagame",
    "invitationcode", "congratulations guys"
]

def fetch_url(url: str, timeout: int = 8) -> Optional[str]:
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.read().decode("utf-8", errors="ignore")
    except Exception as e:
        print(f"[Collector] Error fetching {url}: {e}")
        return None

def is_spam(text: str) -> bool:
    lower = text.lower()
    return any(keyword in lower for keyword in SPAM_KEYWORDS)

def parse_channel_posts(channel_handle: str = "Governments_Jobs_Sarkari_Naukri", resolve_articles: bool = True) -> List[Dict[str, Any]]:
    url = f"https://t.me/s/{channel_handle}"
    print(f"[Collector] Fetching latest posts from public web mirror: {url}")
    page_html = fetch_url(url, timeout=10)
    if not page_html:
        print("[Collector] Warning: Unable to fetch web preview, using fallback.")
        return []

    # Split per message block (mirrors src/lib/telegramLive.ts)
    parts = page_html.split('<div class="tgme_widget_message_wrap')
    if len(parts) <= 1:
        print("[Collector] Found 0 raw post blocks.")
        return []

    print(f"[Collector] Found {len(parts) - 1} raw post blocks.")
    collected = []

    for idx, part in enumerate(parts[1:], start=1):
        post_match = re.search(r'data-post="([^"]+)"', part)
        time_match = re.search(r'datetime="([^"]+)"', part)
        text_match = re.search(r'<div class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>', part, re.DOTALL)
        if not text_match:
            continue

        post_id = post_match.group(1) if post_match else f"{channel_handle}/{idx}"
        published_at = time_match.group(1) if time_match else None
        raw_text = text_match.group(1)

        cleaned = re.sub(r'<br\s*/?>', '\n', raw_text)
        text = html_lib.unescape(re.sub(r'<[^>]+>', '', cleaned)).strip()

        if not text or is_spam(text):
            continue

        links = re.findall(r'href="([^"]+)"', raw_text)
        parsed = extract_job_details(text, links, post_id, published_at=published_at, resolve_articles=resolve_articles)
        if parsed:
            collected.append(parsed)

    # Newest Telegram post first
    collected.sort(key=lambda j: int(j.get("telegram_post_id") or 0) if str(j.get("telegram_post_id") or "").isdigit() else 0, reverse=True)
    print(f"[Collector] Successfully extracted {len(collected)} legitimate recruitment posts.")
    return collected

def extract_job_details(
    text: str,
    links: List[str],
    post_id: str,
    published_at: Optional[str] = None,
    resolve_articles: bool = True,
) -> Optional[Dict[str, Any]]:
    indicators = [
        "recruitment", "apprentice", "eligibility", "vacancies", "vacancy",
        "salary", "stipend", "posts", "admit card", "result", "reminder",
        "officer", "assistant", "exam date", "walk-in", "technician", "engineer", "lecturer"
    ]
    if not any(k in text.lower() for k in indicators):
        return None

    lines = [line.strip() for line in text.split("\n") if line.strip()]
    if not lines:
        return None

    # Title parsing (strip emojis and excess punctuation cleanly)
    first_line = re.sub(r'[\U00010000-\U0010ffff\u2600-\u27bf\ufffd]', '', lines[0])
    first_line = re.sub(r'!+', '', first_line)
    first_line = re.sub(r'\s+', ' ', first_line).strip() or "Government Recruitment"
    title = first_line
    has_year = bool(re.search(r'202\d', title))
    full_title = title if has_year else f"{title} Recruitment 2026"

    # Categorization heuristic
    category = "Central Govt"
    state = "All India"
    all_india = True
    org = "Government of India"

    text_lower = text.lower()
    if "csir" in text_lower:
        org = "Council of Scientific & Industrial Research (CSIR)"
        category = "PSU / Research"
    elif "cspgcl" in text_lower or "chhattisgarh" in text_lower:
        org = "Chhattisgarh State Power Generation Co. Ltd."
        category = "State Govt / PSC"
        state = "Chhattisgarh"
        all_india = False
    elif "rrb" in text_lower or "railway" in text_lower:
        org = "Railway Recruitment Boards (RRB)"
        category = "Railways"
    elif "ssc" in text_lower:
        org = "Staff Selection Commission (SSC)"
        category = "Central Govt"
    elif "upsc" in text_lower:
        org = "Union Public Service Commission (UPSC)"
        category = "Central Govt"
    elif "bank" in text_lower or "ibps" in text_lower or "sbi" in text_lower:
        org = "Public Sector Banking (IBPS/SBI)"
        category = "Banking"
    elif "air force" in text_lower or "afcat" in text_lower:
        org = "Indian Air Force"
        category = "Defence"
    elif "army" in text_lower:
        org = "Indian Army"
        category = "Defence"
    elif "navy" in text_lower:
        org = "Indian Navy"
        category = "Defence"
    elif "police" in text_lower:
        category = "Police"
    elif "madhya pradesh" in text_lower or "mppsc" in text_lower or "mpeb" in text_lower:
        category = "State Govt / PSC"
        state = "Madhya Pradesh"
    elif "uttar pradesh" in text_lower or "upsssc" in text_lower:
        category = "State Govt / PSC"
        state = "Uttar Pradesh"

    # Vacancy count (preserve comma-separated counts like 35,600)
    vacancies = 0
    v_match = re.search(r'(?:Vacancies|Total Active Vacancies|Posts)\s*:\s*([\d,]+[\+]?)', text, re.IGNORECASE)
    if v_match:
        digits = re.sub(r'\D', '', v_match.group(1))
        vacancies = int(digits) if digits else 0

    # Eligibility & Qualifications
    qual_match = re.search(r'Eligibility\s*:\s*([^\n\r]+)', text, re.IGNORECASE)
    qualification_text = qual_match.group(1).strip() if qual_match else "Refer to official notification"

    qual_cats = []
    q_lower = qualification_text.lower()
    if "10th" in q_lower or "matric" in q_lower:
        qual_cats.append("10th Pass")
    if "12th" in q_lower or "10+2" in q_lower or "intermediate" in q_lower:
        qual_cats.append("12th Pass")
    if "iti" in q_lower:
        qual_cats.append("ITI")
    if "diploma" in q_lower:
        qual_cats.append("Diploma")
    if "b.e" in q_lower or "b.tech" in q_lower or "engineering" in q_lower:
        qual_cats.append("B.E./B.Tech")
    if "graduate" in q_lower or "degree" in q_lower or "bachelor" in q_lower:
        qual_cats.append("Graduate")
    if not qual_cats:
        qual_cats.append("Graduate")

    # Salary
    sal_match = re.search(r'(?:Salary|Salary Range|Stipend)\s*:\s*([^\n\r]+)', text, re.IGNORECASE)
    salary = sal_match.group(1).strip() if sal_match else "As per Govt Rules"

    # Deadlines
    date_match = re.search(r'(?:Last Date|Walk-in Interview|Date)\s*:\s*([^\n\r]+)', text, re.IGNORECASE)
    last_date = date_match.group(1).strip() if date_match else "Check Notification"

    # Find article link
    article_link = next((l for l in links if "govtjobsalert.in" in l or ".gov.in" in l or ".nic.in" in l), "")
    if not article_link and links:
        article_link = links[0]

    # Resolve official links with a short timeout so CI never stalls
    resolved = resolve_official_notification(article_link) if resolve_articles else {"official_pdf": None, "official_apply": None}
    official_apply = resolved["official_apply"] or article_link or ""
    official_pdf = resolved["official_pdf"] or (article_link if ".pdf" in article_link.lower() or "files.govtjobsalert.in/" in article_link.lower() else "")

    def _is_official_domain(u: str) -> bool:
        if not u:
            return False
        low = u.lower()
        return not ("govtjobsalert.in" in low or "t.me/" in low or low.rstrip("/") == "https://india.gov.in")

    is_verified = _is_official_domain(official_apply) or (_is_official_domain(official_pdf) and ".pdf" in official_pdf.lower())
    numeric_post_id = post_id.split("/")[-1]

    slug = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')

    return {
        "id": slug or f"job-{numeric_post_id}",
        "title": full_title,
        "short_title": title,
        "organization": org,
        "org_code": org.split()[0],
        "category": category,
        "state": state,
        "all_india": all_india,
        "total_vacancies": vacancies,
        "qualification_category": qual_cats,
        "qualification_details": qualification_text,
        "salary_range": salary,
        "salary_details": salary,
        "age_limit": "18 - 35 years (Standard relaxations apply)",
        "application_fee": "Refer to notification",
        "application_mode": "Walk-in Interview" if "walk-in" in text.lower() else "Online",
        "start_date": published_at.split("T")[0] if published_at and "T" in published_at else datetime.now().strftime("%Y-%m-%d"),
        "last_date": last_date,
        "exam_date": "To be intimated soon",
        "verification_status": "OFFICIALLY_VERIFIED" if is_verified else "PENDING_VERIFICATION",
        "application_status": "OPEN",
        "official_website": official_apply or "https://india.gov.in/",
        "official_notification_pdf": official_pdf,
        "official_apply_url": official_apply,
        "telegram_source": f"https://t.me/Governments_Jobs_Sarkari_Naukri/{numeric_post_id}",
        "telegram_post_id": numeric_post_id,
        "selection_process": "Merit / Written Examination / Document Verification",
        "how_to_apply": f"1. Read the official advertisement carefully.\n2. Verify qualification criteria.\n3. Apply online at the official portal: {resolved['official_apply'] or article_link or 'official website'}.",
        "tags": [category, state] + qual_cats,
        **({"first_detected_at": published_at} if published_at else {}),
    }

def resolve_official_notification(article_url: str) -> Dict[str, Optional[str]]:
    if not article_url or not article_url.startswith("http") or "govtjobsalert.in" not in article_url:
        return {"official_pdf": None, "official_apply": None}

    html = fetch_url(article_url, timeout=4)
    if not html:
        return {"official_pdf": None, "official_apply": None}

    links = re.findall(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', html, re.IGNORECASE)
    official_pdf = None
    official_apply = None

    for href, anchor in links:
        clean_text = re.sub(r'<[^>]+>', '', anchor).strip().lower()
        href_lower = href.lower()

        # Check for Official Notification PDF
        if not official_pdf:
            if (".pdf" in href_lower and not any(bad in href_lower for bad in ["whatsapp", "share"])) or "download official notification" in clean_text:
                official_pdf = href

        # Check for Official Apply / Official Website
        if not official_apply:
            if any(term in clean_text for term in ["official website", "apply online", "visit portal"]):
                if not any(bad in href_lower for bad in ["govtjobsalert.in/tag", "govtjobsalert.in/category", "t.me", "whatsapp.com"]):
                    official_apply = href

    return {"official_pdf": official_pdf, "official_apply": official_apply}
