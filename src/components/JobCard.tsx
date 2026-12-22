"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { JobPosting } from "@/types/job";
import { getEffectiveApplicationStatus, hasDirectOfficialPdf, hasOfficialPortal, isPdfUrl } from "@/lib/jobs";
import { ShieldCheck, FileDown, ArrowRight, Bookmark, Share2, Check } from "lucide-react";

interface JobCardProps {
  job: JobPosting;
  referenceDate?: Date | null;
}

export default function JobCard({ job, referenceDate }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("saved_jobs");
      if (saved) {
        const ids: string[] = JSON.parse(saved);
        setIsSaved(ids.includes(job.id));
      }
    } catch {
      // localStorage fallback
    }
  }, [job.id]);

  const toggleSave = () => {
    try {
      const saved = localStorage.getItem("saved_jobs");
      let ids: string[] = saved ? JSON.parse(saved) : [];
      if (ids.includes(job.id)) {
        ids = ids.filter((id) => id !== job.id);
        setIsSaved(false);
      } else {
        ids.push(job.id);
        setIsSaved(true);
      }
      localStorage.setItem("saved_jobs", JSON.stringify(ids));
    } catch {
      // localStorage fallback
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/jobs/${job.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: job.title,
          text: `Check out ${job.organization} Recruitment: ${job.total_vacancies} Vacancies`,
          url,
        });
      } catch {
        // Share cancelled
      }
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isVerified = hasOfficialPortal(job) || hasDirectOfficialPdf(job);
  const hasOfficialPdf = hasDirectOfficialPdf(job);
  const showPdfButton = isPdfUrl(job.official_notification_pdf);
  const effectiveStatus = getEffectiveApplicationStatus(job, referenceDate);
  const isClosingSoon = effectiveStatus === "CLOSING_SOON";
  const isClosed = effectiveStatus === "CLOSED";

  return (
    <article className="flex flex-col rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors">
      <div className="p-5 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-center gap-1.5 text-[13px] text-zinc-500 dark:text-zinc-400 min-w-0">
            <span className="truncate">{job.organization}</span>
            {isVerified ? (
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Official portal linked" />
            ) : (
              <span className="shrink-0 text-amber-700 dark:text-amber-400">· Notice digest</span>
            )}
            {isClosed && (
              <span className="shrink-0 text-[11px] font-medium px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                Closed
              </span>
            )}
          </p>
          <div className="flex items-center -mr-1.5 -mt-1.5 shrink-0 text-zinc-400">
            <button
              onClick={toggleSave}
              className={`p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer ${
                isSaved ? "text-orange-600" : "hover:text-zinc-700 dark:hover:text-zinc-200"
              }`}
              aria-label={isSaved ? "Remove from saved" : "Save this job"}
              aria-pressed={isSaved}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-1.5 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              aria-label={copied ? "Link copied" : "Share this job"}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Link href={`/jobs/${job.id}`} className="block mt-1.5">
          <h3 className="text-[17px] font-semibold leading-snug text-zinc-900 dark:text-white hover:underline underline-offset-2 decoration-zinc-300 line-clamp-2">
            {job.title}
          </h3>
        </Link>

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">Posts</dt>
            <dd className="font-medium tabular-nums text-zinc-900 dark:text-zinc-100">
              {job.total_vacancies > 0 ? job.total_vacancies.toLocaleString("en-IN") : "See notice"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs text-zinc-500 dark:text-zinc-400">Pay</dt>
            <dd className="text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug" title={job.salary_range}>
              {job.salary_range}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="sr-only">Qualification</dt>
            <dd className="flex flex-wrap gap-1.5">
              {job.qualification_category.map((q) => (
                <span key={q} className="text-xs px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                  {q}
                </span>
              ))}
              <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                {job.all_india ? "All India" : job.state}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
        <div className="min-w-0 text-sm">
          <span className="text-zinc-500 dark:text-zinc-400">{isClosed ? "Closed " : "Last date "}</span>
          <span
            className={`font-medium ${
              isClosed
                ? "text-zinc-500 dark:text-zinc-400 line-through"
                : isClosingSoon
                  ? "text-red-700 dark:text-red-400"
                  : "text-zinc-900 dark:text-zinc-100"
            }`}
          >
            {job.last_date}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {showPdfButton && (
            <a
              href={job.official_notification_pdf}
              target="_blank"
              rel="noopener noreferrer"
              title={hasOfficialPdf ? "Official board PDF" : "Mirrored notification PDF"}
              className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <FileDown className="w-3.5 h-3.5" />
              {hasOfficialPdf ? "Official PDF" : "Notice PDF"}
            </a>
          )}
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex items-center gap-1 h-8 px-3 rounded-md text-sm font-medium bg-orange-600 hover:bg-orange-700 text-white transition-colors"
          >
            Details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
