import { JobPosting, JobFilters } from "@/types/job";
import jobsData from "@/data/jobs.json";

function decodeEntities(str: string): string {
  if (!str) return "";
  return str
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&#33;/g, "!");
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

export function filterJobs(jobs: JobPosting[], filters: JobFilters): JobPosting[] {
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
      const hasQual = job.qualification_category.includes(filters.qualification as any);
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
      if (filters.status === "CLOSING_SOON") {
        const isClosingSoon =
          job.application_status === "CLOSING_SOON" ||
          (job.last_date && job.last_date.toLowerCase().includes("december"));
        if (!isClosingSoon) return false;
      } else if (job.application_status !== filters.status) {
        return false;
      }
    }

    return true;
  });
}

export function getJobStatistics() {
  const jobs = getAllJobs();
  const totalVacancies = jobs.reduce((sum, j) => sum + (j.total_vacancies || 0), 0);
  const verifiedCount = jobs.filter((j) => j.verification_status === "OFFICIALLY_VERIFIED").length;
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
