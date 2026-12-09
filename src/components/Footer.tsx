import Link from "next/link";
import { Briefcase, ShieldCheck, Send, ExternalLink } from "lucide-react";

export default function Footer() {
  const centralBoards = [
    { name: "UPSC Official Portal", url: "https://upsc.gov.in/" },
    { name: "Staff Selection Commission (SSC)", url: "https://ssc.gov.in/" },
    { name: "Railway Recruitment Boards (RRB)", url: "https://www.rrbapply.gov.in/" },
    { name: "Banking Recruitment (IBPS)", url: "https://www.ibps.in/" },
    { name: "State Bank of India (SBI Careers)", url: "https://sbi.bank.in/web/careers" },
    { name: "Indian Air Force (AFCAT)", url: "https://careerairforce.gov.in/" },
    { name: "Join Indian Army", url: "https://joinindianarmy.nic.in/" },
    { name: "India Post GDS Portal", url: "https://indiapostgdsonline.gov.in/" },
  ];

  const stateBoards = [
    { name: "Madhya Pradesh PSC (MPPSC)", url: "https://mppsc.mp.gov.in/" },
    { name: "MP Employees Selection Board (ESB)", url: "https://esb.mp.gov.in/" },
    { name: "Uttar Pradesh PSC (UPPSC)", url: "https://uppsc.up.nic.in/" },
    { name: "UP Subordinate Services (UPSSSC)", url: "https://upsssc.gov.in/" },
    { name: "Rajasthan Staff Selection (RSMSSB)", url: "https://rsmssb.rajasthan.gov.in/" },
    { name: "Bihar Public Service (BPSC)", url: "https://www.bpsc.bih.nic.in/" },
  ];

  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 text-xs border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* Brand Col */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-orange-600 to-emerald-600 flex items-center justify-center text-white font-bold">
                <Briefcase className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                Bharat<span className="text-orange-500">Job</span><span className="text-emerald-500">Alert</span>
              </span>
            </Link>

            <p className="text-slate-400 text-xs leading-relaxed">
              India&apos;s next-generation government recruitment discovery platform. Combining automated real-time alert tracking with 100% official gazette verification.
            </p>

            <div className="pt-2">
              <a
                href="https://t.me/Governments_Jobs_Sarkari_Naukri"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/30 px-3 py-1.5 rounded-lg transition"
              >
                <Send className="w-3.5 h-3.5" />
                Join 205k+ Telegram Channel
              </a>
            </div>
          </div>

          {/* Central Boards */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">
              Central Recruitment Boards
            </h4>
            <ul className="space-y-2">
              {centralBoards.map((b, idx) => (
                <li key={idx}>
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition flex items-center justify-between group"
                  >
                    <span>{b.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* State Commissions */}
          <div>
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">
              State PSCs & Recruitment
            </h4>
            <ul className="space-y-2">
              {stateBoards.map((b, idx) => (
                <li key={idx}>
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition flex items-center justify-between group"
                  >
                    <span>{b.name}</span>
                    <ExternalLink className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Verification & Legal */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-xs mb-3">
              Trust & Transparency
            </h4>
            <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700/60 text-slate-300 space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>Verification Policy</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                All vacancies displayed are extracted from official recruitment advertisements published by authorized government boards. We never invent vacancy counts or salary claims.
              </p>
            </div>
          </div>
        </div>

        {/* Disclaimer Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>
            <strong>Disclaimer:</strong> Bharat Job Alert is an independent recruitment tracking portal. We are NOT a government entity. Users are advised to confirm all terms from the official recruitment advertisement before applying.
          </p>
          <p className="shrink-0">
            &copy; 2026 Bharat Job Alert · Crafted for Indian Aspirants
          </p>
        </div>
      </div>
    </footer>
  );
}
