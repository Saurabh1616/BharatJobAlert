"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import HeroBanner from "@/components/HeroBanner";
import JobCard from "@/components/JobCard";
import FilterSidebar from "@/components/FilterSidebar";
import Footer from "@/components/Footer";
import {
  getAllJobs,
  filterJobs,
  getDaysRemaining,
  getEffectiveApplicationStatus,
  hasDirectOfficialPdf,
  hasOfficialPortal,
} from "@/lib/jobs";
import { JobPosting } from "@/types/job";
import { ArrowRight, Search, X, RotateCcw } from "lucide-react";
import Link from "next/link";

const AUTO_SYNC_INTERVAL_MS = 45000;

export default function Home() {
  const [allJobs, setAllJobs] = useState<JobPosting[]>(() => getAllJobs());
  const [referenceDate, setReferenceDate] = useState<Date | null>(null);
  const [isLiveSyncing, setIsLiveSyncing] = useState(false);
  const [liveUpdateTime, setLiveUpdateTime] = useState<string | null>(null);

  // Filter & Sort States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedQualification, setSelectedQualification] = useState("All");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortBy, setSortBy] = useState<"latest" | "vacancies">("latest");
  const [activeTab, setActiveTab] = useState<
    "ALL" | "CENTRAL" | "RAILWAYS" | "BANKING" | "DEFENCE" | "STATE" | "DEADLINES"
  >("ALL");

  // Dynamic Statistics (only open/active notifications)
  const stats = useMemo(() => {
    const openJobs = allJobs.filter((j) => getEffectiveApplicationStatus(j, referenceDate) !== "CLOSED");
    const totalVacancies = openJobs.reduce((sum, j) => sum + (j.total_vacancies || 0), 0);
    const verifiedCount = openJobs.filter((j) => hasOfficialPortal(j) || hasDirectOfficialPdf(j)).length;
    const centralCount = openJobs.filter((j) => j.category === "Central Govt").length;
    const railwayCount = openJobs.filter((j) => j.category === "Railways").length;
    const bankCount = openJobs.filter((j) => j.category === "Banking").length;
    const defenceCount = openJobs.filter((j) => j.category === "Defence").length;

    return {
      totalJobs: openJobs.length,
      totalVacancies,
      verifiedCount,
      centralCount,
      railwayCount,
      bankCount,
      defenceCount,
    };
  }, [allJobs, referenceDate]);

  // Fetch real-time updates automatically with cache bypass
  const fetchLiveUpdates = useCallback(async () => {
    try {
      setIsLiveSyncing(true);
      const res = await fetch(`/api/jobs?_t=${Date.now()}`, {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache",
        },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.jobs && Array.isArray(data.jobs) && data.jobs.length > 0) {
          setAllJobs(data.jobs);
          const now = new Date();
          setLiveUpdateTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
        }
      }
    } catch (e) {
      console.warn("[Client] Auto-sync fetch error:", e);
    } finally {
      setIsLiveSyncing(false);
    }
  }, []);

  useEffect(() => {
    setReferenceDate(new Date());
    // 1. Sync immediately on mount
    fetchLiveUpdates();

    // 2. Automatic periodic background sync every 45s when tab is visible
    const intervalId = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchLiveUpdates();
      }
    }, AUTO_SYNC_INTERVAL_MS);

    // 3. Auto-sync when user switches back to this tab
    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        fetchLiveUpdates();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [fetchLiveUpdates]);

  const handleTabClick = (
    tab: "ALL" | "CENTRAL" | "RAILWAYS" | "BANKING" | "DEFENCE" | "STATE" | "DEADLINES"
  ) => {
    setActiveTab(tab);
    if (tab === "ALL") {
      setSelectedCategory("All");
      setSelectedStatus("All");
    } else if (tab === "CENTRAL") {
      setSelectedCategory("Central Govt");
      setSelectedStatus("All");
    } else if (tab === "RAILWAYS") {
      setSelectedCategory("Railways");
      setSelectedStatus("All");
    } else if (tab === "BANKING") {
      setSelectedCategory("Banking");
      setSelectedStatus("All");
    } else if (tab === "DEFENCE") {
      setSelectedCategory("Defence");
      setSelectedStatus("All");
    } else if (tab === "STATE") {
      setSelectedCategory("State Govt / PSC");
      setSelectedStatus("All");
    } else if (tab === "DEADLINES") {
      setSelectedCategory("All");
      setSelectedStatus("CLOSING_SOON");
    }
  };

  const handleSearchChange = (q: string) => {
    setSearchQuery(q);
    if (q.trim() && selectedCategory !== "All") {
      const qLower = q.toLowerCase();
      const inCurrentCat = allJobs.some(
        (j) =>
          j.category === selectedCategory &&
          (j.title.toLowerCase().includes(qLower) || j.organization.toLowerCase().includes(qLower))
      );
      if (!inCurrentCat) {
        setSelectedCategory("All");
        setActiveTab("ALL");
      }
    }
  };

  const filteredJobs = useMemo(() => {
    const filtered = filterJobs(
      allJobs,
      {
        searchQuery,
        category: selectedCategory,
        qualification: selectedQualification,
        state: selectedState,
        status: selectedStatus,
      },
      referenceDate
    );

    if (sortBy === "vacancies") {
      return [...filtered].sort((a, b) => (b.total_vacancies || 0) - (a.total_vacancies || 0));
    }

    // Keep open & closing-soon listings ahead of closed listings when status is "All"
    return [...filtered].sort((a, b) => {
      const aClosed = getEffectiveApplicationStatus(a, referenceDate) === "CLOSED" ? 1 : 0;
      const bClosed = getEffectiveApplicationStatus(b, referenceDate) === "CLOSED" ? 1 : 0;
      return aClosed - bClosed;
    });
  }, [allJobs, searchQuery, selectedCategory, selectedQualification, selectedState, selectedStatus, sortBy, referenceDate]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedQualification("All");
    setSelectedState("All");
    setSelectedStatus("All");
    setActiveTab("ALL");
  };

  // Urgent deadlines slice (strictly deadlines within the next 0-7 days)
  const urgentJobs = useMemo(() => {
    return allJobs
      .filter((j) => getEffectiveApplicationStatus(j, referenceDate) === "CLOSING_SOON")
      .sort((a, b) => {
        const da = getDaysRemaining(a.last_date, referenceDate);
        const db = getDaysRemaining(b.last_date, referenceDate);
        if (da === null && db === null) return 0;
        if (da === null) return 1;
        if (db === null) return -1;
        return da - db;
      })
      .slice(0, 4);
  }, [allJobs, referenceDate]);

  const openJobsList = useMemo(
    () => allJobs.filter((j) => getEffectiveApplicationStatus(j, referenceDate) !== "CLOSED"),
    [allJobs, referenceDate]
  );

  const tabs = [
    { id: "ALL", label: "All", count: openJobsList.length },
    { id: "CENTRAL", label: "Central", count: stats.centralCount },
    { id: "RAILWAYS", label: "Railways", count: stats.railwayCount },
    { id: "BANKING", label: "Banking", count: stats.bankCount },
    { id: "DEFENCE", label: "Defence", count: stats.defenceCount },
    { id: "STATE", label: "State PSC", count: openJobsList.filter((j) => j.category === "State Govt / PSC").length },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <HeroBanner
        onSearch={handleSearchChange}
        onSelectQualification={setSelectedQualification}
        onSelectCategory={setSelectedCategory}
        activeQualification={selectedQualification}
        activeCategory={selectedCategory}
        stats={stats}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 w-full flex-1">
        {urgentJobs.length > 0 && (
          <section id="deadlines" className="mb-14 scroll-mt-20">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">Closing soon</h2>
              <button
                onClick={() => {
                  handleTabClick("DEADLINES");
                  document.getElementById("all-jobs")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
              >
                See all
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
              {urgentJobs.map((job) => (
                <li key={job.id} className="border-t border-zinc-200 dark:border-zinc-800">
                  <Link href={`/jobs/${job.id}`} className="group flex flex-col h-full gap-1 pt-3 pb-5">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{job.org_code}</span>
                    <span className="text-sm font-medium leading-snug text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-2 line-clamp-2">
                      {job.short_title}
                    </span>
                    <span className="mt-auto pt-2 text-sm font-medium text-red-700 dark:text-red-400">{job.last_date}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section id="all-jobs" className="scroll-mt-20">
          <div className="flex items-end justify-between gap-4 mb-4">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-white">
              {activeTab === "DEADLINES" ? "All closing soon" : "Open vacancies"}
            </h2>
            <div className="flex items-center gap-3 text-sm text-zinc-500 dark:text-zinc-400">
              <span className="hidden sm:inline" aria-live="polite">
                {isLiveSyncing ? "Updating…" : liveUpdateTime ? `Updated ${liveUpdateTime}` : null}
              </span>
              <button
                onClick={fetchLiveUpdates}
                disabled={isLiveSyncing}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white cursor-pointer disabled:cursor-wait"
                aria-label="Refresh vacancies"
              >
                <RotateCcw className={`w-4 h-4 ${isLiveSyncing ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          <div role="tablist" aria-label="Sector" className="flex gap-1 overflow-x-auto scrollbar-none border-b border-zinc-200 dark:border-zinc-800 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative px-3 pb-3 pt-1 text-sm whitespace-nowrap cursor-pointer transition-colors ${
                    isActive
                      ? "text-zinc-900 dark:text-white font-medium after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-zinc-900 dark:after:bg-white"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  }`}
                >
                  {tab.label}
                  <span className="ml-1.5 tabular-nums text-zinc-400 dark:text-zinc-500">{tab.count}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6 lg:gap-10 items-start">
            <aside className="lg:sticky lg:top-20">
              <FilterSidebar
                selectedCategory={selectedCategory}
                onSelectCategory={(c) => {
                  setSelectedCategory(c);
                  setActiveTab("ALL");
                }}
                selectedQualification={selectedQualification}
                onSelectQualification={setSelectedQualification}
                selectedState={selectedState}
                onSelectState={setSelectedState}
                selectedStatus={selectedStatus}
                onSelectStatus={setSelectedStatus}
                onReset={handleResetFilters}
                totalFilteredCount={filteredJobs.length}
              />
            </aside>

            <div className="min-w-0">
              <div className="flex flex-col sm:flex-row gap-2 mb-5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    aria-label="Filter jobs"
                    placeholder="Filter by post, board or keyword"
                    className="w-full h-9 pl-9 pr-8 text-sm rounded-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-zinc-900 dark:focus:border-zinc-400"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                      aria-label="Clear filter"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "latest" | "vacancies")}
                  className="h-9 px-2.5 text-sm rounded-md bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 cursor-pointer"
                  aria-label="Sort jobs"
                >
                  <option value="latest">Newest first</option>
                  <option value="vacancies">Most posts</option>
                </select>
              </div>

              {(selectedCategory !== "All" || selectedQualification !== "All" || searchQuery || selectedState !== "All" || selectedStatus !== "All") && (
                <div className="flex items-center justify-between mb-4 text-sm text-zinc-500 dark:text-zinc-400">
                  <span>
                    {filteredJobs.length} {filteredJobs.length === 1 ? "match" : "matches"}
                    {searchQuery && <> for &ldquo;<span className="text-zinc-900 dark:text-white">{searchQuery}</span>&rdquo;</>}
                  </span>
                  <button onClick={handleResetFilters} className="hover:text-zinc-900 dark:hover:text-white cursor-pointer underline underline-offset-2">
                    Clear filters
                  </button>
                </div>
              )}

              {filteredJobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} referenceDate={referenceDate} />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-14 text-center">
                  <h3 className="font-medium text-zinc-900 dark:text-white">No jobs match these filters</h3>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 mb-5">
                    Try a broader search such as &quot;SSC&quot;, &quot;Railway&quot; or &quot;Graduate&quot;.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="h-9 px-4 rounded-md text-sm font-medium bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
