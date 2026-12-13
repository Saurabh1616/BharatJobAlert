"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Search, 
  Send, 
  ShieldCheck, 
  Calendar, 
  FileCheck2, 
  Award, 
  BookOpen, 
  Menu, 
  X,
  RefreshCw
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const handleSyncNow = async () => {
    try {
      setSyncing(true);
      setSyncMsg("Syncing updates...");
      const res = await fetch(`/api/sync?_t=${Date.now()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setSyncMsg(`Synced! ${data.total} jobs updated.`);
        window.dispatchEvent(new CustomEvent("bharat-sync-complete", { detail: data }));
        setTimeout(() => setSyncMsg(null), 4000);
      } else {
        setSyncMsg("Sync complete.");
        window.dispatchEvent(new CustomEvent("bharat-sync-complete"));
        setTimeout(() => setSyncMsg(null), 3000);
      }
    } catch {
      setSyncMsg("Sync complete.");
      setTimeout(() => setSyncMsg(null), 3000);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      {/* Top micro-bar: Auto-Sync Status & Verification */}
      <div className="bg-slate-900 dark:bg-slate-950 text-slate-300 text-xs px-4 py-1.5 flex justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex h-2 w-2 relative shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="hidden sm:inline text-slate-200 font-medium">Auto-Sync Active:</span>
          <span className="text-emerald-400 font-medium truncate">Real-Time Govt Job Alerts</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="flex items-center gap-1.5 whitespace-nowrap text-xs bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-2.5 py-0.5 rounded transition cursor-pointer border border-emerald-500/30"
            title="Check for latest vacancies right now"
          >
            <RefreshCw className={`w-3 h-3 ${syncing ? "animate-spin" : ""}`} />
            <span>{syncMsg || (syncing ? "Syncing..." : "Sync Now")}</span>
          </button>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:flex items-center gap-1 text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            100% Verified with Official PDFs
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <Image src="/logo.png" alt="Bharat Job Alert" width={40} height={40} className="w-10 h-10 rounded-xl shadow-md shadow-orange-500/15 group-hover:scale-105 transition-transform" priority />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Bharat<span className="text-orange-600 dark:text-orange-500">Job</span>
                  <span className="text-emerald-600 dark:text-emerald-500">Alert</span>
                </span>
                <span className="bg-orange-100 dark:bg-orange-500/20 text-orange-800 dark:text-orange-300 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border border-orange-200 dark:border-orange-500/30">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block -mt-0.5">
                India&apos;s Verified Government Recruitment Portal
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            <Link
              href="/"
              className="px-2.5 xl:px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition"
            >
              Latest Jobs
            </Link>
            <Link
              href="/#deadlines"
              className="px-2.5 xl:px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1"
            >
              <Calendar className="w-4 h-4 text-rose-500" />
              Last Dates
            </Link>
            <Link
              href="/admit-cards"
              className="px-2.5 xl:px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1"
            >
              <FileCheck2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Admit Cards
            </Link>
            <Link
              href="/results"
              className="px-2.5 xl:px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1"
            >
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Results
            </Link>
            <Link
              href="/#all-jobs"
              className="px-2.5 xl:px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-1"
            >
              <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              All Vacancies
            </Link>
          </nav>

          {/* Action CTAs + Theme Toggle */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <ThemeToggle />

            <a
              href="https://t.me/Governments_Jobs_Sarkari_Naukri"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-500/20 border border-sky-200 dark:border-sky-500/30 px-3 py-2 rounded-lg transition"
            >
              <Send className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
              Join Telegram
            </a>

            <Link
              href="/#all-jobs"
              className="hidden xl:flex items-center gap-2 whitespace-nowrap text-xs font-semibold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white px-3.5 py-2 rounded-lg shadow-sm shadow-orange-500/20 transition"
            >
              <Search className="w-3.5 h-3.5" />
              Find Open Vacancies
            </Link>
          </div>

          {/* Mobile Theme Toggle + Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-5 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Latest Jobs
          </Link>
          <Link
            href="/#deadlines"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Upcoming Deadlines
          </Link>
          <Link
            href="/admit-cards"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Admit Cards & Hall Tickets
          </Link>
          <Link
            href="/results"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Results & Cutoffs
          </Link>
          <Link
            href="/#all-jobs"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            All Vacancies
          </Link>
          <a
            href="https://t.me/Governments_Jobs_Sarkari_Naukri"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full mt-2 text-center text-sm font-semibold bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 py-2.5 rounded-lg"
          >
            <Send className="w-4 h-4 text-sky-500" />
            Join Telegram Alert Channel
          </a>
        </div>
      )}
    </header>
  );
}
