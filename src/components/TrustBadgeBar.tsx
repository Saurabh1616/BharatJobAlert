import { ShieldCheck, FileText, ExternalLink, BellRing, Sparkles } from "lucide-react";

export default function TrustBadgeBar() {
  const highlights = [
    {
      icon: ShieldCheck,
      title: "100% Officially Verified",
      desc: "Every listing is cross-checked against official Govt gazettes & notifications.",
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30",
    },
    {
      icon: FileText,
      title: "Direct Notification PDF",
      desc: "One-click download of the genuine advertisement PDF directly from recruitment boards.",
      color: "text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/30",
    },
    {
      icon: ExternalLink,
      title: "Authentic Apply Links",
      desc: "Direct link to official portals (.gov.in, .nic.in, .res.in) with zero intermediate redirection spam.",
      color: "text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/30",
    },
    {
      icon: BellRing,
      title: "Live Auto-Sync Engine",
      desc: "Continuously tracks announcements and merges verified vacancies automatically in real time.",
      color: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30",
    },
  ];

  return (
    <div className="bg-slate-50/80 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800 py-6 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              The Bharat Job Alert Quality Guarantee
            </h3>
          </div>
          <span className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 text-center md:text-right">
            Unlike legacy aggregators, we verify eligibility, vacancy numbers, and fee tables from official PDFs.
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 rounded-xl p-3 sm:p-4 border border-slate-200 dark:border-slate-800 shadow-2xs hover:shadow-sm transition-shadow flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5"
            >
              <div className={`p-2 sm:p-2.5 rounded-lg border shrink-0 ${item.color}`}>
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {item.title}
                </h4>
                <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
