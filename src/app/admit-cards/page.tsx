import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getDaysRemaining } from "@/lib/jobs";
import { getMergedJobs } from "@/lib/telegramLive";
import { FileCheck2, ExternalLink, Building2 } from "lucide-react";

export const metadata = {
  title: "Admit Cards & Hall Tickets — Bharat Job Alert",
  description: "Download verified government exam admit cards, hall tickets, and city intimation slips.",
};

interface AdmitCardItem {
  id: string;
  title: string;
  organization: string;
  examDate: string;
  status: "RELEASED" | "COMING_SOON" | "CONCLUDED";
  directUrl: string;
  zones: string;
  isLive?: boolean;
  detailHref?: string;
}

const ADMIT_CARDS: AdmitCardItem[] = [
  {
    id: "upsc-epfo-apfc-admit-card",
    title: "UPSC EPFO APFC 2026 Exam Date & Admit Card Notice (20 Dec 2026)",
    organization: "Union Public Service Commission (UPSC)",
    examDate: "20 December 2026 (11:30 AM - 1:30 PM)",
    status: "CONCLUDED",
    directUrl: "https://upsc.gov.in/",
    zones: "All UPSC Examination Centers",
  },
  {
    id: "ssc-cgl-tier-1-admit-card",
    title: "SSC CGL 2026 Tier-I Computer Based Test (CBT) Admit Card",
    organization: "Staff Selection Commission (SSC)",
    examDate: "September 2026",
    status: "CONCLUDED",
    directUrl: "https://ssc.gov.in/login",
    zones: "NR, CR, WR, ER, SR, KKR, MPR, NER, NWR",
  },
  {
    id: "rrb-ntpc-cbt-1-hall-ticket",
    title: "RRB NTPC (CEN 05/2026) City Intimation Slip & Exam Date Notice",
    organization: "Railway Recruitment Boards",
    examDate: "February - March 2027",
    status: "COMING_SOON",
    directUrl: "https://www.rrbapply.gov.in/",
    zones: "All 21 RRB Regions",
  },
  {
    id: "mppsc-prelims-hall-ticket",
    title: "MPPSC State Service Prelims 2026 Entry Pass & Exam Centre Allotment",
    organization: "Madhya Pradesh Public Service Commission",
    examDate: "15 March 2027",
    status: "COMING_SOON",
    directUrl: "https://mppsc.mp.gov.in/",
    zones: "55 MP District Headquarters",
  },
  {
    id: "ibps-po-mains-admit-card",
    title: "IBPS PO / MT-XV Online Main Examination Call Letter",
    organization: "Institute of Banking Personnel Selection",
    examDate: "November 2026",
    status: "CONCLUDED",
    directUrl: "https://www.ibps.in/",
    zones: "Pan-India Online Test Centers",
  },
  {
    id: "iaf-afcat-call-letter",
    title: "Indian Air Force AFCAT 01/2027 Admit Card & Exam Slot Allotment",
    organization: "Indian Air Force",
    examDate: "February 2027",
    status: "COMING_SOON",
    directUrl: "https://afcat.cdac.in/",
    zones: "All AFCAT Test Locations",
  },
];

function resolveEffectiveAdmitStatus(
  card: AdmitCardItem,
  referenceDate?: Date
): "RELEASED" | "COMING_SOON" | "CONCLUDED" {
  if (referenceDate) {
    const days = getDaysRemaining(card.examDate, referenceDate);
    if (days !== null && days < 0) return "CONCLUDED";
  }
  return card.status;
}

function renderAdmitCards(items: AdmitCardItem[], referenceDate?: Date) {
  const resolved = items
    .map((card) => ({ ...card, status: resolveEffectiveAdmitStatus(card, referenceDate) }))
    .sort((a, b) => {
      const rank = (s: AdmitCardItem["status"]) => (s === "RELEASED" ? 0 : s === "COMING_SOON" ? 1 : 2);
      return rank(a.status) - rank(b.status);
    });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {resolved.map((card) => {
        const isConcluded = card.status === "CONCLUDED";
        const isReleased = card.status === "RELEASED";
        const badgeLabel = isConcluded
          ? "Exam Concluded"
          : card.isLive
            ? "Live Update"
            : isReleased
              ? "Available Now"
              : "Announced Soon";

        const badgeClass = isConcluded
          ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
          : isReleased
            ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30"
            : "bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30";

        return (
          <div
            key={card.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3 gap-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                  <Building2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{card.organization}</span>
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${badgeClass}`}>
                  {badgeLabel}
                </span>
              </div>

              <h3 className="font-bold text-slate-900 dark:text-white text-sm leading-snug line-clamp-2">
                {card.detailHref ? (
                  <Link href={card.detailHref} className="hover:text-blue-600 dark:hover:text-blue-400 transition">
                    {card.title}
                  </Link>
                ) : (
                  card.title
                )}
              </h3>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 dark:text-slate-500">Exam Date:</span>
                  <strong className="text-slate-800 dark:text-slate-200 text-right">{card.examDate}</strong>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 dark:text-slate-500">Coverage:</span>
                  <span className="text-slate-700 dark:text-slate-300 text-right">{card.zones}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <a
                href={card.directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-1.5 w-full text-xs font-bold py-2.5 rounded-xl transition ${
                  isConcluded
                    ? "bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
              >
                <span>{isConcluded ? "Visit Official Portal" : "Download Hall Ticket"}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}

async function LiveAdmitCardsGrid() {
  await connection();
  const jobs = await getMergedJobs();

  const liveMatches: AdmitCardItem[] = jobs
    .filter((job) => {
      const hay = `${job.title} ${job.short_title} ${job.exam_date}`.toLowerCase();
      return (
        hay.includes("admit card") ||
        hay.includes("hall ticket") ||
        hay.includes("call letter") ||
        hay.includes("city intimation")
      );
    })
    .map((job) => ({
      id: `live-${job.id}`,
      title: job.title,
      organization: job.organization,
      examDate: job.exam_date && job.exam_date !== "To be announced" ? job.exam_date : job.last_date || "Refer Notification",
      status: "RELEASED" as const,
      directUrl: job.official_apply_url || job.official_notification_pdf || job.official_website,
      zones: job.all_india ? "All India Candidates" : job.state,
      isLive: true,
      detailHref: `/jobs/${job.id}`,
    }));

  const seenTitles = new Set(liveMatches.map((m) => m.title.toLowerCase()));
  const merged = [...liveMatches, ...ADMIT_CARDS.filter((c) => !seenTitles.has(c.title.toLowerCase()))];
  return renderAdmitCards(merged, new Date());
}

export default function AdmitCardsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors">
      <Navbar />

      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
            <FileCheck2 className="w-4 h-4" />
            <span>Official Examination Passes</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Government Exam Admit Cards & Hall Tickets
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Direct authenticated login links to download your official exam hall tickets, check exam center city slips, and view reporting timing.
          </p>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
        <Suspense fallback={renderAdmitCards(ADMIT_CARDS)}>
          <LiveAdmitCardsGrid />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
