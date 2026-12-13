import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getMergedJobs } from "@/lib/telegramLive";
import { ExternalLink, Building2 } from "lucide-react";

export const metadata = {
  title: "Recruitment Results & Answer Keys — Bharat Job Alert",
  description: "Check verified government recruitment results, official answer keys, cutoffs, and merit lists.",
};

interface ResultItem {
  id: string;
  title: string;
  organization: string;
  declaredDate: string;
  type: string;
  pdfUrl: string;
  isLive?: boolean;
  detailHref?: string;
}

const RESULTS_DATA: ResultItem[] = [
  {
    id: "ssc-cgl-tier-1-result",
    title: "SSC CGL 2026 Tier-I Cutoff Marks & Shortlisted Candidates List",
    organization: "Staff Selection Commission",
    declaredDate: "November 2026",
    type: "Result & Merit List",
    pdfUrl: "https://ssc.gov.in/",
  },
  {
    id: "india-post-gds-merit-list-4",
    title: "India Post GDS Schedule-II 4th Circle-Wise Shortlist / Merit List",
    organization: "Department of Posts",
    declaredDate: "November 2026",
    type: "Merit List",
    pdfUrl: "https://indiapostgdsonline.gov.in/",
  },
  {
    id: "upsc-cse-prelims-answer-key",
    title: "UPSC Civil Services Prelims Official Answer Key (GS Paper 1 & CSAT)",
    organization: "Union Public Service Commission",
    declaredDate: "October 2026",
    type: "Answer Key",
    pdfUrl: "https://upsc.gov.in/",
  },
  {
    id: "ibps-po-prelims-scorecard",
    title: "IBPS PO XV Preliminary Examination Scorecard & Marks",
    organization: "Institute of Banking Personnel Selection",
    declaredDate: "October 2026",
    type: "Scorecard",
    pdfUrl: "https://www.ibps.in/",
  },
  {
    id: "csir-nml-interview-results",
    title: "CSIR NML Walk-in Interview Selected Candidates Merit Notice",
    organization: "CSIR NML Jamshedpur",
    declaredDate: "Upcoming (Dec 2026)",
    type: "Merit List",
    pdfUrl: "https://nml.res.in/",
  },
];

function renderResults(items: ResultItem[]) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {items.map((item) => (
        <div
          key={item.id}
          className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between mb-3 gap-2">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate">
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.organization}</span>
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 shrink-0">
                {item.type}
              </span>
            </div>

            <h3 className="font-bold text-zinc-900 dark:text-white text-sm leading-snug line-clamp-2">
              {item.detailHref ? (
                <Link href={item.detailHref} className="hover:underline underline-offset-2 transition">
                  {item.title}
                </Link>
              ) : (
                item.title
              )}
            </h3>

            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 flex justify-between">
              <span>Declared:</span>
              <strong className="text-zinc-800 dark:text-zinc-200">{item.declaredDate}</strong>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <a
              href={item.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 w-full text-sm font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 h-9 rounded-md transition-colors"
            >
              <span>Check Result / PDF</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

async function LiveResultsGrid() {
  await connection();
  const jobs = await getMergedJobs();

  const liveMatches: ResultItem[] = jobs
    .filter((job) => {
      const hay = `${job.title} ${job.short_title}`.toLowerCase();
      return (
        hay.includes("result") ||
        hay.includes("answer key") ||
        hay.includes("merit list") ||
        hay.includes("scorecard") ||
        hay.includes("cutoff") ||
        hay.includes("shortlist")
      );
    })
    .map((job) => ({
      id: `live-${job.id}`,
      title: job.title,
      organization: job.organization,
      declaredDate: job.start_date || "Latest",
      type: "Live Update",
      pdfUrl: job.official_notification_pdf || job.official_apply_url || job.official_website,
      isLive: true,
      detailHref: `/jobs/${job.id}`,
    }));

  const seenTitles = new Set(liveMatches.map((m) => m.title.toLowerCase()));
  const merged = [...liveMatches, ...RESULTS_DATA.filter((r) => !seenTitles.has(r.title.toLowerCase()))];
  return renderResults(merged);
}

export default function ResultsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <div className="border-b border-zinc-200 dark:border-zinc-800 pt-12 pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-white tracking-tight text-balance">
            Government Exam Results & Official Answer Keys
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Verified scorecards, cut-off marks, candidate selection lists, and provisional/final answer key PDFs.
          </p>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full flex-1">
        <Suspense fallback={renderResults(RESULTS_DATA)}>
          <LiveResultsGrid />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
