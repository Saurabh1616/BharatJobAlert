import { JobPosting, JobCategory, QualificationLevel } from "@/types/job";
import defaultJobs from "@/data/jobs.json";
import { getEffectiveApplicationStatus, isDigestOrMirrorUrl, isPdfUrl } from "@/lib/jobs";

const SPAM_KEYWORDS = [
  "mantri mall", "mantrimall", "mantripro", "payment received", "referral",
  "prediction", "predtion", "earn money daily", "r_code", "game has shaken",
  "session sthir", "rummy", "color prediction", "crypto", "trading",
  "big payment", "goa game", "goa999", "withdrawal", "crypto_goagame",
  "invitationcode", "congratulations guys"
];

export function decodeHtmlEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#33;/g, "!")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(parseInt(code, 10)));
}

function isSpam(text: string): boolean {
  const lower = text.toLowerCase();
  return SPAM_KEYWORDS.some((k) => lower.includes(k));
}

function normalizeSlug(str: string): string {
  return decodeHtmlEntities(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function cleanBaseJob(job: JobPosting): JobPosting {
  return {
    ...job,
    title: decodeHtmlEntities(job.title).replace(/\s*Recruitment 2026$/i, (m) =>
      job.title.toLowerCase().indexOf("2026") < job.title.length - m.length ? "" : m
    ),
    short_title: decodeHtmlEntities(job.short_title),
    organization: decodeHtmlEntities(job.organization),
    qualification_details: decodeHtmlEntities(job.qualification_details),
    salary_range: decodeHtmlEntities(job.salary_range),
    salary_details: decodeHtmlEntities(job.salary_details),
    last_date: decodeHtmlEntities(job.last_date),
  };
}

export async function fetchLiveTelegramJobs(
  channel: string = "Governments_Jobs_Sarkari_Naukri"
): Promise<JobPosting[]> {
  try {
    const res = await fetch(`https://t.me/s/${channel}`, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.warn(`[LiveTelegram] HTTP error ${res.status}`);
      return [];
    }

    const html = await res.text();
    const parts = html.split('<div class="tgme_widget_message_wrap');
    if (parts.length <= 1) {
      return [];
    }

    const liveJobs: JobPosting[] = [];

    for (let i = 1; i < parts.length; i++) {
      const part = parts[i];
      const postMatch = /data-post="([^"]+)"/.exec(part);
      const timeMatch = /datetime="([^"]+)"/.exec(part);
      const textMatch = /<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/.exec(part);

      if (!textMatch) continue;

      const postIdFull = postMatch ? postMatch[1] : `${channel}/${i}`;
      const numericPostId = postIdFull.split("/").pop() || `${i}`;
      const publishedAt = timeMatch ? timeMatch[1] : undefined;
      const rawText = textMatch[1];

      const cleanText = decodeHtmlEntities(
        rawText
          .replace(/<br\s*[\/]?>/gi, "\n")
          .replace(/<[^>]+>/g, "")
          .trim()
      );

      if (!cleanText || isSpam(cleanText)) {
        continue;
      }

      const lower = cleanText.toLowerCase();
      const jobSignals = [
        "recruitment",
        "apprentice",
        "eligibility",
        "vacancies",
        "vacancy",
        "salary",
        "stipend",
        "posts",
        "admit card",
        "result",
        "reminder",
        "officer",
        "assistant",
        "exam date",
        "walk-in",
        "technician",
        "engineer",
        "lecturer",
      ];
      if (!jobSignals.some((k) => lower.includes(k))) {
        continue;
      }

      // Extract links
      const links: string[] = [];
      const linkRegex = /href="([^"]+)"/g;
      let lMatch: RegExpExecArray | null;
      while ((lMatch = linkRegex.exec(rawText)) !== null) {
        links.push(lMatch[1]);
      }

      const lines = cleanText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const firstLine = (lines[0] || "Government Recruitment")
        .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFFFD]/gu, "")
        .replace(/!+/g, "")
        .replace(/\s+/g, " ")
        .trim();

      // Vacancies (preserve comma-separated counts like 35,600)
      let vacancies = 0;
      const vacMatch = /(?:Vacancies|Total Active Vacancies|Posts)\s*:\s*([\d,]+[\+]?)/i.exec(cleanText);
      if (vacMatch) {
        const digits = vacMatch[1].replace(/\D/g, "");
        vacancies = digits ? parseInt(digits, 10) : 0;
      }

      // Eligibility
      const qualMatch = /Eligibility\s*:\s*([^\n\r]+)/i.exec(cleanText);
      const postLineMatch = /Post\s*:\s*([^\n\r]+)/i.exec(cleanText);
      const qualText = qualMatch
        ? qualMatch[1].trim()
        : postLineMatch
          ? `Post: ${postLineMatch[1].trim()} (Check Official Notification)`
          : "Check Official Notification";

      // Salary
      const salMatch = /(?:Salary|Salary Range|Stipend)\s*:\s*([^\n\r]+)/i.exec(cleanText);
      const salary = salMatch ? salMatch[1].trim() : "As per Govt Rules";

      // Dates (Last Date, Walk-in, Exam Date)
      const lastDateMatch = /(?:Last Date|Walk-in Interview|Walk-in|Date)\s*:\s*([^\n\r]+)/i.exec(cleanText);
      const examDateMatch = /(?:Exam Date)\s*:\s*([^\n\r]+)/i.exec(cleanText);
      const admitCardMatch = /(?:Admit Card)\s*:\s*([^\n\r]+)/i.exec(cleanText);

      const lastDate = lastDateMatch
        ? lastDateMatch[1].trim()
        : examDateMatch
          ? examDateMatch[1].trim()
          : "Refer Notification";

      const examDate = examDateMatch
        ? examDateMatch[1].trim()
        : admitCardMatch
          ? `Admit Card: ${admitCardMatch[1].trim()}`
          : "To be announced";

      // Organization & Category
      let org = "Government of India";
      let orgCode = "GOI";
      let cat: JobCategory = "Central Govt";
      let state = "All India";

      if (lower.includes("rrb") || lower.includes("railway")) {
        org = "Railway Recruitment Boards (RRB)";
        orgCode = "RRB";
        cat = "Railways";
      } else if (lower.includes("csir")) {
        org = lower.includes("cimap")
          ? "CSIR - Central Institute of Medicinal & Aromatic Plants"
          : lower.includes("nml")
            ? "CSIR - National Metallurgical Laboratory"
            : "Council of Scientific & Industrial Research (CSIR)";
        orgCode = "CSIR";
        cat = "PSU / Research";
        if (lower.includes("lucknow")) state = "Uttar Pradesh";
      } else if (lower.includes("midhani")) {
        org = "Mishra Dhatu Nigam Limited (MIDHANI)";
        orgCode = "MIDHANI";
        cat = "PSU / Research";
      } else if (lower.includes("rites")) {
        org = "RITES Limited (Govt. of India Enterprise)";
        orgCode = "RITES";
        cat = "PSU / Research";
      } else if (lower.includes("cspgcl") || lower.includes("chhattisgarh")) {
        org = "Chhattisgarh State Power Generation Co. Ltd.";
        orgCode = "CSPGCL";
        cat = "State Govt / PSC";
        state = "Chhattisgarh";
      } else if (lower.includes("ssc")) {
        org = "Staff Selection Commission (SSC)";
        orgCode = "SSC";
        cat = "Central Govt";
      } else if (lower.includes("upsc")) {
        org = "Union Public Service Commission (UPSC)";
        orgCode = "UPSC";
        cat = "Central Govt";
      } else if (lower.includes("exim") || lower.includes("bank") || lower.includes("ibps") || lower.includes("sbi")) {
        org = lower.includes("exim") ? "Export-Import Bank of India (EXIM)" : "Public Sector Banking";
        orgCode = lower.includes("exim") ? "EXIM" : "IBPS";
        cat = "Banking";
      } else if (lower.includes("bel") || lower.includes("bharat electronics")) {
        org = "Bharat Electronics Limited (BEL)";
        orgCode = "BEL";
        cat = "PSU / Research";
      } else if (lower.includes("thdc")) {
        org = "THDC India Limited";
        orgCode = "THDCIL";
        cat = "PSU / Research";
      } else if (lower.includes("imsc")) {
        org = "The Institute of Mathematical Sciences (IMSc)";
        orgCode = "IMSc";
        cat = "PSU / Research";
        state = "Tamil Nadu";
      } else if (lower.includes("nta")) {
        org = "National Testing Agency (NTA)";
        orgCode = "NTA";
        cat = "Central Govt";
      } else if (lower.includes("air force") || lower.includes("afcat") || lower.includes("army") || lower.includes("navy")) {
        org = "Defence & Armed Forces";
        orgCode = "Defence";
        cat = "Defence";
      } else if (lower.includes("police")) {
        org = lower.includes("a&n") ? "Andaman & Nicobar Police" : "State Police Recruitment";
        orgCode = "Police";
        cat = "Police";
      } else if (lower.includes("kea") || lower.includes("karnataka")) {
        org = "Karnataka Examination Authority (KEA)";
        orgCode = "KEA";
        cat = "State Govt / PSC";
        state = "Karnataka";
      }

      // Qualification categories
      const qualCats: QualificationLevel[] = [];
      const ql = qualText.toLowerCase();
      if (ql.includes("10th") || ql.includes("matric")) qualCats.push("10th Pass");
      if (ql.includes("12th") || ql.includes("10+2")) qualCats.push("12th Pass");
      if (ql.includes("iti")) qualCats.push("ITI");
      if (ql.includes("diploma")) qualCats.push("Diploma");
      if (ql.includes("b.e") || ql.includes("be/") || ql.includes("b.tech") || ql.includes("engineering"))
        qualCats.push("B.E./B.Tech");
      if (
        ql.includes("graduate") ||
        ql.includes("degree") ||
        ql.includes("master") ||
        ql.includes("bca") ||
        ql.includes("b.sc") ||
        ql.includes("ph.d") ||
        ql.includes("law")
      ) {
        qualCats.push("Graduate");
      }
      if (qualCats.length === 0) qualCats.push("Graduate");

      const slug = normalizeSlug(firstLine);
      const articleLink =
        links.find((l) => l.includes("govtjobsalert.in") || l.includes(".gov.in") || l.includes(".nic.in")) ||
        links[0] ||
        "";

      const has2026 = /202\d/.test(firstLine);
      const cleanTitle = has2026 ? firstLine : `${firstLine} Recruitment 2026`;
      const isDirectOfficial = Boolean(articleLink && !isDigestOrMirrorUrl(articleLink));
      const directPdf = isPdfUrl(articleLink) ? articleLink : "";

      liveJobs.push({
        id: slug || `job-${numericPostId}`,
        title: cleanTitle,
        short_title: firstLine,
        organization: org,
        org_code: orgCode,
        category: cat,
        state,
        all_india: state === "All India",
        total_vacancies: vacancies,
        qualification_category: qualCats,
        qualification_details: qualText,
        salary_range: salary,
        salary_details: salary,
        age_limit: "18 - 35 years (Standard relaxations apply)",
        application_fee: "Refer to notification",
        application_mode: lower.includes("walk-in") ? "Walk-in Interview" : "Online",
        start_date: publishedAt ? publishedAt.split("T")[0] : "2026-12-09",
        last_date: lastDate,
        exam_date: examDate,
        verification_status: isDirectOfficial ? "OFFICIALLY_VERIFIED" : "PENDING_VERIFICATION",
        application_status: "OPEN",
        official_website: articleLink || "https://india.gov.in/",
        official_notification_pdf: directPdf,
        official_apply_url: articleLink,
        telegram_source: `https://t.me/Governments_Jobs_Sarkari_Naukri/${numericPostId}`,
        telegram_post_id: numericPostId,
        selection_process: lower.includes("walk-in")
          ? "Walk-in Interview & Document Verification"
          : "Written / Computer Based Test (CBT) / Interview & Document Verification",
        how_to_apply: `1. Review eligibility criteria in official notification.\n2. Submit registration or check updates via official portal: ${
          articleLink || "Authorized website"
        }.\n3. Keep a copy of submitted application / admit card for reference.`,
        tags: [cat, state, ...qualCats],
        first_detected_at: publishedAt,
      });
    }

    // Newest post first
    liveJobs.sort((a, b) => {
      const idA = parseInt(a.telegram_post_id || "0", 10) || 0;
      const idB = parseInt(b.telegram_post_id || "0", 10) || 0;
      return idB - idA;
    });

    return liveJobs;
  } catch (err) {
    console.error("[LiveTelegram] Scraping error:", err);
    return [];
  }
}

/**
 * Resolves direct official PDF & recruitment portal from a digest article URL.
 */
async function resolveArticleLinks(articleUrl: string): Promise<{ pdf?: string; official?: string }> {
  if (!articleUrl || !articleUrl.includes("govtjobsalert.in")) {
    return {};
  }
  try {
    const res = await fetch(articleUrl, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return {};
    const html = await res.text();
    const linkMatches = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];

    let pdf: string | undefined;
    let official: string | undefined;

    for (const [, href, text] of linkMatches) {
      const clean = text.replace(/<[^>]+>/g, "").trim().toLowerCase();
      const h = href.toLowerCase();
      if (h.includes("whatsapp") || h.includes("t.me") || h.includes("twitter") || h.includes("facebook")) {
        continue;
      }

      if (!pdf && (h.endsWith(".pdf") || clean.includes("notification pdf") || clean.includes("download official notification"))) {
        pdf = href;
      }
      if (!official && (clean.includes("official website") || clean.includes("apply online") || clean.includes("visit "))) {
        if (!h.includes("govtjobsalert.in")) {
          official = href;
        }
      }
    }
    return { pdf, official };
  } catch {
    return {};
  }
}

/**
 * Combines curated jobs with live scraped updates uniformly, newest updates first.
 */
export async function getMergedJobs(): Promise<JobPosting[]> {
  const baseJobs = (defaultJobs as JobPosting[]).map(cleanBaseJob);
  const liveJobs = await fetchLiveTelegramJobs();

  const seenIds = new Set<string>();
  const seenPostIds = new Set<string>();
  const merged: JobPosting[] = [];

  // 1. Add newest live posts first
  for (const job of liveJobs) {
    const cleanId = job.id.replace(/-33$/, "");
    if (!seenIds.has(cleanId) && (!job.telegram_post_id || !seenPostIds.has(job.telegram_post_id))) {
      seenIds.add(cleanId);
      if (job.telegram_post_id) seenPostIds.add(job.telegram_post_id);
      merged.push(job);
    }
  }

  // 2. Merge curated & historical posts without duplication
  for (const job of baseJobs) {
    const cleanId = job.id.replace(/-33$/, "");
    const postMatch = job.telegram_post_id && seenPostIds.has(job.telegram_post_id);
    if (!seenIds.has(cleanId) && !seenIds.has(job.id) && !postMatch) {
      seenIds.add(cleanId);
      seenIds.add(job.id);
      if (job.telegram_post_id) seenPostIds.add(job.telegram_post_id);
      merged.push(job);
    }
  }

  const now = new Date();
  return merged.map((job) => ({
    ...job,
    application_status: getEffectiveApplicationStatus(job, now),
  }));
}

export async function findJobById(id: string): Promise<JobPosting | undefined> {
  const merged = await getMergedJobs();
  const target = merged.find(
    (j) =>
      j.id === id ||
      j.id.toLowerCase() === id.toLowerCase() ||
      j.id.replace(/-33$/, "") === id.replace(/-33$/, "")
  );

  if (!target) return undefined;

  // Enrich digest URL with real PDF and official portal URL on-demand
  if (target.official_apply_url && target.official_apply_url.includes("govtjobsalert.in")) {
    const resolved = await resolveArticleLinks(target.official_apply_url);
    const officialPortal = resolved.official || target.official_apply_url;
    const pdfUrl = resolved.pdf || target.official_notification_pdf;
    const isVerified = Boolean(
      (officialPortal && !isDigestOrMirrorUrl(officialPortal)) ||
        (pdfUrl && isPdfUrl(pdfUrl) && !isDigestOrMirrorUrl(pdfUrl))
    );
    return {
      ...target,
      verification_status: isVerified ? "OFFICIALLY_VERIFIED" : "PENDING_VERIFICATION",
      official_notification_pdf: pdfUrl,
      official_apply_url: officialPortal,
      official_website: officialPortal || target.official_website,
    };
  }

  return target;
}
