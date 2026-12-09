import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAllJobs } from "@/lib/jobs";
import { findJobById } from "@/lib/telegramLive";
import {
  ShieldCheck,
  Building2,
  Calendar,
  IndianRupee,
  Users,
  GraduationCap,
  MapPin,
  FileDown,
  ExternalLink,
  ChevronLeft,
  CheckCircle2,
  AlertCircle,
  Send,
  FileText
} from "lucide-react";

interface JobPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const jobs = getAllJobs();
  return jobs.map((j) => ({ id: j.id }));
}

function JobDetailSkeleton() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 animate-pulse">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 mb-8 space-y-4">
        <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded-full" />
        <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-100 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
      </div>
    </main>
  );
}

async function JobDetailContent({ params }: JobPageProps) {
  const { id } = await params;
  const job = await findJobById(id);

  if (!job) {
    notFound();
  }

  const isVerified = job.verification_status === "OFFICIALLY_VERIFIED";

  return (
    <>
      {/* Breadcrumb Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to All Vacancies
          </Link>

          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{job.category}</span>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium truncate max-w-xs">
              {job.short_title}
            </span>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                {isVerified ? (
                  <span className="inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold px-3 py-1 rounded-full">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Officially Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-bold px-3 py-1 rounded-full">
                    <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Verification In Progress
                  </span>
                )}

                <span className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {job.category}
                </span>

                <span className="bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 text-xs font-semibold px-2.5 py-1 rounded-full">
                  {job.all_india ? "All India Candidates Eligible" : `State: ${job.state}`}
                </span>
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 font-semibold">
                <Building2 className="w-4 h-4 text-slate-400" />
                <span>{job.organization}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                {job.title}
              </h1>
            </div>

            {/* Direct Official Apply CTA box */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 lg:w-72 bg-slate-50 dark:bg-slate-800/70 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <span className="block font-medium">Application Mode</span>
                <span className="font-bold text-slate-900 dark:text-white text-sm">{job.application_mode}</span>
              </div>

              {job.official_apply_url ? (
                <a
                  href={job.official_apply_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-sm font-bold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white py-3 px-4 rounded-xl shadow-xs transition"
                >
                  <span>Apply on Official Portal</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <button
                  disabled
                  className="flex items-center justify-center gap-2 text-xs font-semibold bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 py-3 px-4 rounded-xl"
                >
                  Refer Notification Below
                </button>
              )}

              {job.official_notification_pdf && (
                <a
                  href={job.official_notification_pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 text-xs font-semibold bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 py-2.5 px-4 rounded-xl transition"
                >
                  <FileDown className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <span>Official Notification PDF</span>
                </a>
              )}
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Total Vacancies</span>
              </div>
              <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                {job.total_vacancies > 0 ? job.total_vacancies.toLocaleString() : "Check Notice"}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                <IndianRupee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>Salary / Pay Scale</span>
              </div>
              <span className="text-sm font-bold text-slate-900 dark:text-white block truncate">
                {job.salary_range}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <span>Last Date to Apply</span>
              </div>
              <span className="text-sm font-bold text-rose-700 dark:text-rose-400 block">
                {job.last_date}
              </span>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-xs font-medium mb-1">
                <MapPin className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Job Location</span>
              </div>
              <span className="text-sm font-bold text-slate-900 dark:text-white block truncate">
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
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                <GraduationCap className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Eligibility & Educational Qualification
                </h2>
              </div>

              <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex flex-wrap gap-2 mb-2">
                  {job.qualification_category.map((q, idx) => (
                    <span
                      key={idx}
                      className="bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 text-xs font-bold px-3 py-1 rounded-md"
                    >
                      {q} Required
                    </span>
                  ))}
                </div>

                <div className="bg-purple-50/60 dark:bg-purple-950/30 p-4 rounded-xl border border-purple-100 dark:border-purple-500/20 text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {job.qualification_details}
                </div>

                <div className="pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                    Age Limit & Relaxations
                  </h3>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold">{job.age_limit}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    *SC/ST candidates get up to 5 years relaxation; OBC gets 3 years; PwD gets 10 years as per Government of India rules.
                  </p>
                </div>
              </div>
            </section>

            {/* Selection Process */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Selection Process & Stages
                </h2>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-700 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-medium">
                {job.selection_process}
              </div>
            </section>

            {/* How to Apply Step by Step */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100 dark:border-slate-800 mb-4">
                <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Step-by-Step Application Guide
                </h2>
              </div>

              <div className="bg-orange-50/50 dark:bg-orange-950/20 p-4 rounded-xl border border-orange-100 dark:border-orange-500/20 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed font-medium">
                {job.how_to_apply}
              </div>
            </section>

            {/* Official Important Links Table */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Official Recruitment Links & Verification Data
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase text-[11px]">
                    <tr>
                      <th className="p-3 rounded-l-lg">Resource</th>
                      <th className="p-3">Source Authenticity</th>
                      <th className="p-3 rounded-r-lg text-right">Direct Link</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    <tr>
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                        Official Notification PDF
                      </td>
                      <td className="p-3">
                        <span className="text-emerald-700 dark:text-emerald-400 font-medium">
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
                          <span className="text-slate-400">Available on Board Site</span>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                        Online Application Portal
                      </td>
                      <td className="p-3">
                        <span className="text-blue-700 dark:text-blue-400 font-medium">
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
                          <span className="text-slate-400">Refer Notice</span>
                        )}
                      </td>
                    </tr>

                    <tr>
                      <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                        Official Organization Website
                      </td>
                      <td className="p-3">
                        <span className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                          {job.official_website}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <a
                          href={job.official_website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium"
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
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                Important Dates
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Application Started</span>
                  <span className="font-bold text-slate-900 dark:text-white">{job.start_date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Last Date to Apply</span>
                  <span className="font-extrabold text-rose-700 dark:text-rose-400 text-sm">{job.last_date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Examination / Interview</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200 text-right max-w-[160px]">
                    {job.exam_date}
                  </span>
                </div>
              </div>
            </div>

            {/* Application Fees */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Application Fee Structure
              </h3>

              <div className="bg-emerald-50/60 dark:bg-emerald-950/30 p-3.5 rounded-xl border border-emerald-100 dark:border-emerald-500/20 text-xs font-semibold text-emerald-900 dark:text-emerald-300">
                {job.application_fee}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                Pay fee online through UPI, Net Banking, Credit/Debit card or SBI Challan where applicable.
              </p>
            </div>

            {/* Early Alert Widget */}
            <div className="bg-gradient-to-br from-sky-900 to-slate-900 text-white rounded-2xl p-5 shadow-xs border border-sky-800/60">
              <div className="flex items-center gap-2 mb-2">
                <Send className="w-4 h-4 text-sky-400" />
                <h4 className="font-bold text-xs uppercase tracking-wider text-sky-300">
                  Instant Job Alerts
                </h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Stay ahead of the competition. Receive instant vacancy notifications directly on Telegram before server traffic spikes.
              </p>
              <a
                href="https://t.me/Governments_Jobs_Sarkari_Naukri"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold bg-sky-500 hover:bg-sky-400 text-white py-2.5 px-3 rounded-xl transition"
              >
                <span>Join Official Alert Channel</span>
                <ExternalLink className="w-3.5 h-3.5" />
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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors">
      <Navbar />
      <Suspense fallback={<JobDetailSkeleton />}>
        <JobDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
