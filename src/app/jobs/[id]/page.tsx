import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  getAllJobs,
  getEffectiveApplicationStatus,
  getJobById,
  hasDirectOfficialPdf,
  hasOfficialPortal,
  isPdfUrl,
} from "@/lib/jobs";
import { findJobById } from "@/lib/telegramLive";
import {
  ShieldCheck,
  Building2,
  Calendar,
  IndianRupee,
  Users,
  MapPin,
  FileDown,
  ExternalLink,
  ChevronLeft,
  AlertCircle,
  Send
} from "lucide-react";

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  return jobs.map((j) => ({ id: j.id }));
}

export async function generateMetadata({ params }: JobPageProps): Promise<Metadata> {
  // Saved listings only: live Telegram ones would need a network call before the page could start.
  const job = getJobById((await params).id);
  if (!job) return {};
  return {
    title: `${job.title} — Bharat Job Alert`,
    description: `${job.organization}: ${job.title}. Last date: ${job.last_date}. Qualification: ${job.qualification_details}.`,
  };
}

function JobDetailSkeleton() {
  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full flex-1 animate-pulse">
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-8 mb-8 space-y-4">
        <div className="h-6 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
        <div className="h-8 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  );
}

async function JobDetailContent({ params }: JobPageProps) {
  await connection();
  const { id } = await params;
  const job = await findJobById(id);

  if (!job) {
    notFound();
  }

  const isVerified = hasOfficialPortal(job) || hasDirectOfficialPdf(job);
  const hasOfficialPdf = hasDirectOfficialPdf(job);
  const showPdfButton = isPdfUrl(job.official_notification_pdf);
  const effectiveStatus = getEffectiveApplicationStatus(job, new Date());
  const isClosed = effectiveStatus === "CLOSED";

  return (
    <>
      {/* Breadcrumb Bar */}
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 py-3 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-orange-600 dark:hover:text-orange-400 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to All Vacancies
          </Link>

          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>{job.category}</span>
            <span>/</span>
            <span className="text-zinc-900 dark:text-white font-medium truncate max-w-xs">
              {job.short_title}
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 sm:p-8 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Official Portal Linked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-bold px-3 py-1 rounded-full">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Digest / Mirror Source
                  </span>
                )}

                {isClosed && (
                  <span className="bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-bold px-2.5 py-1 rounded-full">
                    Closed
                  </span>
                )}

                <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {job.category}
                </span>

                <span className="bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {job.all_india ? "All India Candidates Eligible" : `State: ${job.state}`}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 font-semibold">
                <Building2 className="w-4 h-4 text-zinc-400" />
                <span>{job.organization}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-white tracking-tight leading-snug">
                {job.title}
              </h1>
            </div>

            {/* Direct Official Apply CTA box */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-72 bg-zinc-50 dark:bg-zinc-800/70 p-4 rounded-xl border border-zinc-200 dark:border-zinc-700">
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                <span className="block font-medium">Application Mode</span>
                <span className="font-bold text-zinc-900 dark:text-white text-sm">{job.application_mode}</span>
              </div>

              {job.official_apply_url ? (
                <a
                  href={job.official_apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white h-11 px-4 rounded-md transition-colors"
                >
                  <span>{hasOfficialPortal(job) ? "Apply on Official Portal" : "View Recruitment Notice"}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 text-xs font-semibold bg-zinc-200 dark:bg-zinc-700 text-zinc-500 dark:text-zinc-400 py-3 px-4 rounded-xl"
                >
                  Refer Notification Below
                </button>
              )}

              {showPdfButton && (
                <a
                  href={job.official_notification_pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm font-medium bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-300 dark:border-zinc-700 h-10 px-4 rounded-md transition-colors"
                >
                  <FileDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>{hasOfficialPdf ? "Official Notification PDF" : "Notification PDF (Mirror)"}</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800">
            <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs font-medium mb-1">
                <Users className="w-4 h-4 text-zinc-400" />
                <span>Total Vacancies</span>
              </div>
              <span className="text-xl font-semibold text-zinc-900 dark:text-white">
                {job.total_vacancies > 0 ? job.total_vacancies.toLocaleString() : "Check Notice"}
              </span>
            </div>

            <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs font-medium mb-1">
                <IndianRupee className="w-4 h-4 text-zinc-400" />
                <span>Salary / Pay Scale</span>
              </div>
              <span className="text-sm font-bold text-zinc-900 dark:text-white block truncate">
                {job.salary_range}
              </span>
            </div>

            <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs font-medium mb-1">
                <Calendar className="w-4 h-4 text-zinc-400" />
                <span>{isClosed ? "Application Closed" : "Last Date to Apply"}</span>
              </div>
              <span className={`text-sm font-bold block ${isClosed ? "text-zinc-500 dark:text-zinc-400 line-through" : "text-red-700 dark:text-red-400"}`}>
                {job.last_date}
              </span>
            </div>

            <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
              <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-xs font-medium mb-1">
                <MapPin className="w-4 h-4 text-zinc-400" />
                <span>Job Location</span>
              </div>
              <span className="text-sm font-bold text-zinc-900 dark:text-white block truncate">
                {job.all_india ? "All India Posting" : job.state}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Content Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info Section (2 cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Eligibility & Education */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                  Eligibility & Educational Qualification
                </h2>
              </div>

              <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">
                <div className="flex flex-wrap gap-2 mb-2">
                  {job.qualification_category.map((q, idx) => (
                    <span
                      key={idx}
                      className="bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium px-2.5 py-1 rounded-md"
                    >
                      {q} Required
                    </span>
                  ))}
                </div>

                <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
                  {job.qualification_details}
                </div>

                <div className="pt-2">
                  <h3 className="text-sm font-medium text-zinc-500 dark:text-zinc-400 mb-1">
                    Age Limit & Relaxations
                  </h3>
                  <p className="text-zinc-800 dark:text-zinc-200 font-semibold">{job.age_limit}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    *SC/ST candidates get up to 5 years relaxation; OBC gets 3 years; PwD gets 10 years as per Government of India rules.
                  </p>
                </div>
              </div>
            </section>

            {/* Selection Process */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                  Selection Process & Stages
                </h2>
              </div>

              <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {job.selection_process}
              </div>
            </section>

            {/* How to Apply Step by Step */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="pb-4 border-b border-zinc-100 dark:border-zinc-800 mb-4">
                <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white">
                  Step-by-Step Application Guide
                </h2>
              </div>

              <div className="text-[15px] text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {job.how_to_apply}
              </div>
            </section>

            {/* Official Important Links Table */}
            <section className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6">
              <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-white mb-4">
                Official Recruitment Links & Verification Data
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-zinc-500 dark:text-zinc-400 font-medium border-b border-zinc-200 dark:border-zinc-800">
                    <tr>
                      <th className="p-3 rounded-l-lg">Resource</th>
                      <th className="p-3">Source Authenticity</th>
                      <th className="p-3 rounded-r-lg text-right">Direct Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    <tr>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        Official Notification PDF
                      </td>
                      <td className="p-3">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          Original Gazette Copy
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {job.official_notification_pdf ? (
                          <a
                            href={job.official_notification_pdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:text-orange-700 font-bold"
                          >
                            <span>Download PDF</span>
                            <FileDown className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-zinc-400">Available on Board Site</span>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        Online Application Portal
                      </td>
                      <td className="p-3">
                        <span className="text-zinc-600 dark:text-zinc-400">
                          Direct Recruitment Board
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {job.official_apply_url ? (
                          <a
                            href={job.official_apply_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:text-orange-700 font-bold"
                          >
                            <span>Apply Online</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="text-zinc-400">Refer Notice</span>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <td className="p-3 font-semibold text-zinc-900 dark:text-zinc-100">
                        Official Organization Website
                      </td>
                      <td className="p-3">
                        <span className="text-zinc-600 dark:text-zinc-400 font-mono text-[11px]">
                          {job.official_website}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <a
                          href={job.official_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white font-medium"
                        >
                          <span>Visit Website</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Sidebar Info (1 col) */}
          <div className="space-y-6">
            {/* Important Dates */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
              <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white mb-3">
                Important Dates
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Application Started</span>
                  <span className="font-bold text-zinc-900 dark:text-white">{job.start_date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Last Date to Apply</span>
                  <span className="font-semibold text-red-700 dark:text-red-400 text-sm">{job.last_date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-zinc-100 dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400 font-medium">Examination / Interview</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 text-right max-w-[160px]">
                    {job.exam_date}
                  </span>
                </div>
              </div>
            </div>

            {/* Application Fees */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
              <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white mb-3">
                Application Fee Structure
              </h3>

              <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
                {job.application_fee}
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-2">
                Pay fee online through UPI, Net Banking, Credit/Debit card or SBI Challan where applicable.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5">
              <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-white">Get new vacancies on Telegram</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Follow the channel for new vacancy notifications.
              </p>
              <a
                href="https://t.me/Governments_Jobs_Sarkari_Naukri"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-1.5 h-9 text-sm font-medium rounded-md bg-zinc-900 text-white hover:bg-zinc-700 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Join the channel
              </a>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default function JobDetailPage({ params }: JobPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <Suspense fallback={<JobDetailSkeleton />}>
        <JobDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
