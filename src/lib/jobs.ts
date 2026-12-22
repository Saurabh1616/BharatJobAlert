import { JobPosting, JobFilters, ApplicationStatus } from "@/types/job";
import jobsData from "@/data/jobs.json";

function decodeEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#33;/g, "!");
}

const MONTHS: Record<string, number> = {
  january: 1, jan: 1,
  february: 2, feb: 2,
  march: 3, mar: 3,
  april: 4, apr: 4,
  may: 5,
  june: 6, jun: 6,
  july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  october: 10, oct: 10,
  november: 11, nov: 11,
  december: 12, dec: 12,
};

function makeUtcDate(year: number, month: number, day: number): Date | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) {
    return null;
  }
  return d;
}

/**
 * Parses common Indian recruitment date strings (ISO, "21 December 2026",
 * "Walk-in 15 and 16 December 2026", "21-12-2026", or "September 2026")
 * into a UTC midnight Date representing the latest calendar date mentioned.
 */
export function parseIndianDate(raw?: string | null): Date | null {
  if (!raw) return null;
  const text = raw.trim();
  if (!text) return null;

  const found: Date[] = [];

  // 1. ISO YYYY-MM-DD
  for (const m of text.matchAll(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g)) {
    const d = makeUtcDate(parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10));
    if (d) found.push(d);
  }

  // 2. DD-MM-YYYY or DD/MM/YYYY
  for (const m of text.matchAll(/\b(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})\b/g)) {
    const d = makeUtcDate(parseInt(m[3], 10), parseInt(m[2], 10), parseInt(m[1], 10));
    if (d) found.push(d);
  }

  // 3. "21 December 2026" or "15 and 16 December 2026" or "11, 13, 15 or 18 January 2027"
  const monthRegex =
    /\b(\d{1,2})(?:\s*(?:,|and|or|-|to)\s*\d{1,2})*\s+(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)\s+(\d{4})\b/gi;
  for (const m of text.matchAll(monthRegex)) {
    const month = MONTHS[m[2].toLowerCase()];
    const year = parseInt(m[3], 10);
    const dayMatches = [...m[0].matchAll(/\b(\d{1,2})\b/g)].map((x) => parseInt(x[1], 10));
    for (const day of dayMatches) {
      const d = makeUtcDate(year, month, day);
      if (d) found.push(d);
    }
  }

  if (found.length > 0) {
    found.sort((a, b) => b.getTime() - a.getTime());
    return found[0];
  }

  // 4. Fallback: "September 2026" or "February - March 2027" -> last day of the latest month
  const monthYearRegex =
    /\b(january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec)\s+(\d{4})\b/gi;
  for (const m of text.matchAll(monthYearRegex)) {
    const month = MONTHS[m[1].toLowerCase()];
    const year = parseInt(m[2], 10);
    if (month && year) {
      found.push(new Date(Date.UTC(year, month, 0))); // last day of month
    }
  }

  if (found.length > 0) {
    found.sort((a, b) => b.getTime() - a.getTime());
    return found[0];
  }

  return null;
}

/** Returns today's calendar date at UTC midnight in Asia/Kolkata (IST). */
export function getTodayIstUtc(referenceDate: Date = new Date()): Date {
  const istIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(referenceDate);
  const [y, m, d] = istIso.split("-").map((n) => parseInt(n, 10));
  return new Date(Date.UTC(y, m - 1, d));
}

export function getDaysRemaining(dateStr?: string | null, referenceDate?: Date | null): number | null {
  if (!referenceDate) return null;
  const target = parseIndianDate(dateStr);
  if (!target) return null;
  const today = getTodayIstUtc(referenceDate);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function getEffectiveApplicationStatus(
  job: Pick<JobPosting, "last_date" | "application_status">,
  referenceDate?: Date | null
): ApplicationStatus {
  if (job.application_status === "CLOSED") return "CLOSED";
  if (referenceDate) {
    const days = getDaysRemaining(job.last_date, referenceDate);
    if (days !== null) {
      if (days < 0) return "CLOSED";
      if (days <= 7) return "CLOSING_SOON";
      return "OPEN";
    }
  }
  return job.application_status || "OPEN";
}

export function isDigestOrMirrorUrl(url?: string | null): boolean {
  if (!url) return false;
  const lower = url.toLowerCase();
  return (
    lower.includes("govtjobsalert.in") ||
    lower.includes("t.me/") ||
    lower === "https://india.gov.in/" ||
    lower === "https://india.gov.in"
  );
}

export function isPdfUrl(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.toLowerCase().split("?")[0].split("#")[0];
  return clean.endsWith(".pdf") || url.toLowerCase().includes("files.govtjobsalert.in/");
}

export function hasOfficialPortal(job: Pick<JobPosting, "official_apply_url" | "official_website">): boolean {
  return Boolean(
    (job.official_apply_url && !isDigestOrMirrorUrl(job.official_apply_url)) ||
      (job.official_website && !isDigestOrMirrorUrl(job.official_website))
  );
}

export function hasDirectOfficialPdf(job: Pick<JobPosting, "official_notification_pdf">): boolean {
  return Boolean(
    job.official_notification_pdf &&
      isPdfUrl(job.official_notification_pdf) &&
      !isDigestOrMirrorUrl(job.official_notification_pdf)
  );
}

export function getAllJobs(): JobPosting[] {
  return (jobsData as JobPosting[]).map((job) => ({
    ...job,
    title: decodeEntities(job.title),
    short_title: decodeEntities(job.short_title),
    organization: decodeEntities(job.organization),
    qualification_details: decodeEntities(job.qualification_details),
    salary_range: decodeEntities(job.salary_range),
    last_date: decodeEntities(job.last_date),
  }));
}

export function getJobById(id: string): JobPosting | undefined {
  const all = getAllJobs();
  return all.find((j) => j.id === id || j.id.toLowerCase() === id.toLowerCase());
}

export function filterJobs(
  jobs: JobPosting[],
  filters: JobFilters,
  referenceDate?: Date | null
): JobPosting[] {
  return jobs.filter((job) => {
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase().trim();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchShort = job.short_title.toLowerCase().includes(q);
      const matchOrg = job.organization.toLowerCase().includes(q);
      const matchCat = job.category.toLowerCase().includes(q);
      const matchQual = job.qualification_details.toLowerCase().includes(q);
      const matchState = job.state.toLowerCase().includes(q);
      const matchTags = job.tags.some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchShort && !matchOrg && !matchCat && !matchQual && !matchState && !matchTags) {
        return false;
      }
    }

    if (filters.category && filters.category !== "All") {
      if (job.category !== filters.category) return false;
    }

    if (filters.qualification && filters.qualification !== "All") {
      const hasQual = job.qualification_category.includes(filters.qualification as JobPosting["qualification_category"][number]);
      if (!hasQual) return false;
    }

    if (filters.state && filters.state !== "All") {
      if (filters.state === "All India") {
        if (!job.all_india) return false;
      } else {
        if (job.state !== filters.state && !job.all_india) return false;
      }
    }

    if (filters.status && filters.status !== "All") {
      const effectiveStatus = getEffectiveApplicationStatus(job, referenceDate);
      if (filters.status === "OPEN") {
        if (effectiveStatus === "CLOSED") return false;
      } else if (effectiveStatus !== filters.status) {
        return false;
      }
    }

    return true;
  });
}

export function getJobStatistics(referenceDate?: Date | null) {
  const jobs = getAllJobs().filter((j) => getEffectiveApplicationStatus(j, referenceDate) !== "CLOSED");
  const totalVacancies = jobs.reduce((sum, j) => sum + (j.total_vacancies || 0), 0);
  const verifiedCount = jobs.filter((j) => hasOfficialPortal(j) || hasDirectOfficialPdf(j)).length;
  const centralCount = jobs.filter((j) => j.category === "Central Govt").length;
  const railwayCount = jobs.filter((j) => j.category === "Railways").length;
  const bankCount = jobs.filter((j) => j.category === "Banking").length;
  const defenceCount = jobs.filter((j) => j.category === "Defence").length;

  return {
    totalJobs: jobs.length,
    totalVacancies,
    verifiedCount,
    centralCount,
    railwayCount,
    bankCount,
    defenceCount,
  };
}
