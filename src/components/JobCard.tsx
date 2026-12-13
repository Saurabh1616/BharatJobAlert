"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { JobPosting } from "@/types/job";
import {
  ShieldCheck,
  Clock,
  Building2,
  Users,
  GraduationCap,
  IndianRupee,
  MapPin,
  Calendar,
  FileDown,
  ExternalLink,
  Bookmark,
  Share2,
  AlertCircle
} from "lucide-react";

interface JobCardProps {
  job: JobPosting;
}

export default function JobCard({ job }: JobCardProps) {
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

  const isVerified = job.verification_status === "OFFICIALLY_VERIFIED";
  const isClosingSoon =
    job.application_status === "CLOSING_SOON" ||
    (job.last_date && job.last_date.toLowerCase().includes("dec"));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 overflow-hidden flex flex-col justify-between group">
      {/* Top Card Header */}
      <div className="p-5 pb-4">
        {/* Badges Row */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Verification Status */}
            {isVerified ? (
              <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Officially Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-500/30 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Verification In Progress
              </span>
            )}

            {/* Category */}
            <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium px-2 py-0.5 rounded-full">
              {job.category}
            </span>

            {/* Closing Soon Pill */}
            {isClosingSoon && (
              <span className="inline-flex items-center gap-0.5 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-[11px] font-medium px-2 py-0.5 rounded-full border border-rose-200 dark:border-rose-500/30">
                <AlertCircle className="w-3 h-3 text-rose-500 dark:text-rose-400" />
                Deadlines Near
              </span>
            )}
          </div>

          {/* Action icon buttons */}
          <div className="flex items-center gap-1 text-slate-400">
            <button
              onClick={toggleSave}
              className={`p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer ${
                isSaved ? "text-amber-500" : "hover:text-slate-700 dark:hover:text-slate-200"
              }`}
              title={isSaved ? "Remove from saved" : "Bookmark this vacancy"}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={handleShare}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
              title="Share job details"
            >
              <Share2 className="w-4 h-4" />
            </button>
            {copied && (
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Copied!</span>
            )}
          </div>
        </div>

        {/* Organization Name */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
          <Building2 className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
          <span>{job.organization}</span>
        </div>

        {/* Job Title */}
        <Link href={`/jobs/${job.id}`}>
          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug">
            {job.title}
          </h3>
        </Link>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
          {/* Vacancies */}
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <div className="w-6 h-6 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-tight">Total Posts</span>
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {job.total_vacancies > 0 ? `${job.total_vacancies.toLocaleString()} Vacancies` : "See Notice"}
              </span>
            </div>
          </div>

          {/* Salary / Pay */}
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 min-w-0">
            <div className="w-6 h-6 rounded-md bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <IndianRupee className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 block leading-tight">Pay Scale / Stipend</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2 leading-snug" title={job.salary_range}>{job.salary_range}</span>
            </div>
          </div>

          {/* Qualification */}
          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 col-span-2 mt-1">
            <div className="w-6 h-6 rounded-md bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] text-slate-400 dark:text-slate-500">Eligibility:</span>
              {job.qualification_category.map((q, idx) => (
                <span
                  key={idx}
                  className="bg-purple-50 dark:bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-200/60 dark:border-purple-500/30 text-[10px] font-semibold px-2 py-0.5 rounded"
                >
                  {q}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Deadline & Action Buttons */}
      <div className="bg-slate-50/70 dark:bg-slate-800/60 p-4 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-3">
        {/* Dates and Location */}
        <div className="flex items-start justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-start gap-1 text-slate-600 dark:text-slate-300 font-medium">
            <Calendar className="w-3.5 h-3.5 mt-px shrink-0 text-orange-600 dark:text-orange-400" />
            <span>
              Last Date: <strong className="text-slate-900 dark:text-white">{job.last_date}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0 whitespace-nowrap text-slate-500 dark:text-slate-400">
            <MapPin className="w-3.5 h-3.5" />
            <span>{job.all_india ? "All India" : job.state}</span>
          </div>
        </div>

        {/* CTAs */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          {job.official_notification_pdf ? (
            <a
              href={job.official_notification_pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 py-2 px-3 rounded-lg transition"
            >
              <FileDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              Official Notice
            </a>
          ) : (
            <Link
              href={`/jobs/${job.id}`}
              className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 py-2 px-3 rounded-lg transition"
            >
              Check Notice
            </Link>
          )}

          <Link
            href={`/jobs/${job.id}`}
            className="flex items-center justify-center gap-1.5 text-xs font-semibold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white py-2 px-3 rounded-lg shadow-2xs transition"
          >
            <span>View Details</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
