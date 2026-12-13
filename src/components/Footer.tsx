import { Logo } from "./Navbar";
import { Send } from "lucide-react";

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

  const linkList = (title: string, items: { name: string; url: string }[]) => (
    <div>
      <h4 className="text-sm font-medium text-zinc-900 dark:text-white mb-3">{title}</h4>
      <ul className="space-y-2">
        {items.map((b) => (
          <li key={b.url}>
            <a href={b.url} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-900 dark:hover:text-white transition-colors">
              {b.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <footer className="mt-20 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_1fr_1fr] gap-10">
          <div className="space-y-4 max-w-xs">
            <Logo />
            <p className="leading-relaxed">
              Vacancies are taken from official recruitment advertisements. We link to the original PDF and never invent post counts or pay.
            </p>
            <a
              href="https://t.me/Governments_Jobs_Sarkari_Naukri"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-white hover:underline underline-offset-2"
            >
              <Send className="w-3.5 h-3.5" />
              Join the Telegram channel
            </a>
          </div>
          {linkList("Central boards", centralBoards)}
          {linkList("State commissions", stateBoards)}
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-start justify-between gap-4 text-xs text-zinc-500">
          <p className="max-w-2xl leading-relaxed">
            Bharat Job Alert is an independent site and not a government body. Always confirm eligibility, fees and dates in the official advertisement before applying.
          </p>
          <p className="shrink-0">&copy; 2026 Bharat Job Alert</p>
        </div>
      </div>
    </footer>
  );
}
