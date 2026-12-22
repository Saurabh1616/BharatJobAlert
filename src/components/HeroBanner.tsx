"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";

interface HeroBannerProps {
  onSearch: (q: string) => void;
  onSelectQualification: (qual: string) => void;
  onSelectCategory: (cat: string) => void;
  activeQualification: string;
  activeCategory: string;
  stats: {
    totalJobs: number;
    totalVacancies: number;
    verifiedCount: number;
  };
}

export default function HeroBanner({
  onSearch,
  onSelectQualification,
  activeQualification,
  stats,
}: HeroBannerProps) {
  const [searchInput, setSearchInput] = useState("");

  const scrollToJobs = () => {
    setTimeout(() => {
      const el = document.getElementById("all-jobs");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(searchInput);
    scrollToJobs();
  };

  const handleClear = () => {
    setSearchInput("");
    onSearch("");
  };

  const quickQuals = [
    "All",
    "10th Pass",
    "12th Pass",
    "Graduate",
    "B.E./B.Tech",
    "Diploma",
    "ITI",
  ];

  return (
    <section className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-16 sm:pb-12">
        <h1 className="max-w-3xl text-[2rem] leading-[1.1] sm:text-5xl sm:leading-[1.05] font-semibold tracking-tight text-zinc-900 dark:text-white text-balance">
          Government jobs across India, with direct portal and notice links.
        </h1>
        <p className="mt-4 max-w-xl text-base sm:text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Every listing links to the issuing board&apos;s portal or notice summary, with notification PDFs attached where available.
        </p>

        <form onSubmit={handleSearchSubmit} className="mt-8 max-w-2xl" role="search">
          <div className="flex items-center gap-2 h-12 pl-4 pr-1.5 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 focus-within:border-zinc-900 dark:focus-within:border-zinc-400 transition-colors">
            <Search className="w-4.5 h-4.5 text-zinc-400 shrink-0" aria-hidden />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                onSearch(e.target.value);
              }}
              aria-label="Search jobs"
              placeholder="Search post, board or state"
              className="flex-1 min-w-0 bg-transparent text-[15px] text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              className="h-9 px-4 rounded-md bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium shrink-0 cursor-pointer transition-colors"
            >
              Search
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
          <span className="text-sm text-zinc-500 dark:text-zinc-400 shrink-0 mr-1">Qualification</span>
          {quickQuals.map((q) => {
            const isActive = activeQualification === q;
            return (
              <button
                key={q}
                aria-pressed={isActive}
                onClick={() => {
                  onSelectQualification(q);
                  scrollToJobs();
                }}
                className={`h-8 px-3 rounded-full text-sm whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900"
                    : "border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-500 dark:hover:border-zinc-500"
                }`}
              >
                {q}
              </button>
            );
          })}
        </div>

        <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 text-sm">
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Open notifications</dt>
            <dd className="mt-0.5 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">{stats.totalJobs}</dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Total posts</dt>
            <dd className="mt-0.5 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">{stats.totalVacancies.toLocaleString("en-IN")}</dd>
          </div>
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Official portal linked</dt>
            <dd className="mt-0.5 text-2xl font-semibold tabular-nums text-zinc-900 dark:text-white">{stats.verifiedCount}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
