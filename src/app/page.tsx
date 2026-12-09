"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import HeroBanner from "@/components/HeroBanner";
import TrustBadgeBar from "@/components/TrustBadgeBar";
import JobCard from "@/components/JobCard";
import FilterSidebar from "@/components/FilterSidebar";
import Footer from "@/components/Footer";
import { getAllJobs, filterJobs } from "@/lib/jobs";
import { JobPosting } from "@/types/job";
import { 
  Briefcase, 
  Flame, 
  Sparkles,
  ArrowRight,
  Search,
  X,
  RotateCcw,
  ArrowUpDown
} from "lucide-react";
import Link from "next/link";

const AUTO_SYNC_INTERVAL_MS = 45000;

export default function Home() {
  const [allJobs, setAllJobs] = useState<JobPosting[]>(() => getAllJobs());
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

  // Dynamic Statistics
  const stats = useMemo(() => {
    const totalVacancies = allJobs.reduce((sum, j) => sum + (j.total_vacancies || 0), 0);
    const verifiedCount = allJobs.filter((j) => j.verification_status === "OFFICIALLY_VERIFIED").length;
    const centralCount = allJobs.filter((j) => j.category === "Central Govt").length;
    const railwayCount = allJobs.filter((j) => j.category === "Railways").length;
    const bankCount = allJobs.filter((j) => j.category === "Banking").length;
    const defenceCount = allJobs.filter((j) => j.category === "Defence").length;

    return {
      totalJobs: allJobs.length,
      totalVacancies,
      verifiedCount,
      centralCount,
      railwayCount,
      bankCount,
      defenceCount,
    };
  }, [allJobs]);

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

    // 4. Listen for manual Navbar sync button
    const handleManualSync = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.jobs && Array.isArray(customEvent.detail.jobs)) {
        setAllJobs(customEvent.detail.jobs);
        const now = new Date();
        setLiveUpdateTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } else {
        fetchLiveUpdates();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("bharat-sync-complete", handleManualSync);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("bharat-sync-complete", handleManualSync);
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
    const filtered = filterJobs(allJobs, {
      searchQuery,
      category: selectedCategory,
      qualification: selectedQualification,
      state: selectedState,
      status: selectedStatus,
    });

    if (sortBy === "vacancies") {
      return [...filtered].sort((a, b) => (b.total_vacancies || 0) - (a.total_vacancies || 0));
    }

    // "latest" keeps newest auto-synced updates first (by post ID / timestamp)
    return filtered;
  }, [allJobs, searchQuery, selectedCategory, selectedQualification, selectedState, selectedStatus, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedQualification("All");
    setSelectedState("All");
    setSelectedStatus("All");
    setActiveTab("ALL");
  };

  // Urgent deadlines slice
  const urgentJobs = useMemo(() => {
    return allJobs
      .filter(
        (j) =>
          j.last_date &&
          (j.last_date.toLowerCase().includes("dec") || j.application_status === "CLOSING_SOON")
      )
      .slice(0, 4);
  }, [allJobs]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors">
      <Navbar />

      {/* Hero with Search and Highlights */}
      <HeroBanner
        onSearch={handleSearchChange}
        onSelectQualification={setSelectedQualification}
        onSelectCategory={setSelectedCategory}
        activeQualification={selectedQualification}
        activeCategory={selectedCategory}
        stats={stats}
      />

      {/* Trust & Verification Guarantee */}
      <TrustBadgeBar />

      {/* Main Portal Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
        {/* Urgent Deadlines Alert Ticker */}
        {urgentJobs.length > 0 && (
          <div
            id="deadlines"
            className="mb-10 bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 dark:from-rose-950/30 dark:via-amber-950/20 dark:to-orange-950/20 border border-rose-200/80 dark:border-rose-500/30 rounded-2xl p-5 shadow-xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-rose-600 text-white font-bold">
                  <Flame className="w-4 h-4 animate-pulse" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Application Deadlines Approaching Soon
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Apply before registrations close on official portals
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleTabClick("DEADLINES")}
                className="text-xs font-semibold text-rose-700 dark:text-rose-400 hover:text-rose-800 dark:hover:text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <span>View All Deadlines</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {urgentJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/jobs/${job.id}`}
                  className="bg-white dark:bg-slate-900 p-3.5 rounded-xl border border-rose-100 dark:border-rose-500/20 hover:border-rose-300 dark:hover:border-rose-500/50 transition-shadow shadow-2xs hover:shadow-xs group flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span className="font-semibold text-rose-600 dark:text-rose-400">{job.org_code}</span>
                      <span className="bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 text-[10px] font-bold px-1.5 py-0.2 rounded">
                        Closing Soon
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition line-clamp-2">
                      {job.short_title}
                    </h4>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Last Date:</span>
                    <strong className="text-rose-700 dark:text-rose-400 font-bold">{job.last_date}</strong>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Section Tabs: Central, Railways, Banking, Defence, State */}
        <div
          id="all-jobs"
          className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none border-b border-slate-200 dark:border-slate-800"
        >
          {[
            { id: "ALL", label: "All Active Jobs", count: allJobs.length },
            { id: "CENTRAL", label: "Central Govt", count: stats.centralCount },
            { id: "RAILWAYS", label: "Railways (RRB)", count: stats.railwayCount },
            { id: "BANKING", label: "Banking (IBPS/SBI)", count: stats.bankCount },
            { id: "DEFENCE", label: "Defence & Forces", count: stats.defenceCount },
            {
              id: "STATE",
              label: "State PSCs",
              count: allJobs.filter((j) => j.category === "State Govt / PSC").length,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id as any)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? "bg-orange-600 text-white shadow-sm shadow-orange-500/20"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Layout: Filter Sidebar + Unified Jobs Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1 lg:sticky lg:top-24">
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
          </div>

          {/* Unified Job Listings Grid */}
          <div className="lg:col-span-3">
            {/* Realtime In-Grid Search, Sort & Auto-Sync Status Bar */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 bg-white dark:bg-slate-900 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs transition-colors">
              <div className="relative flex-1 flex items-center">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Filter jobs instantly by post, organization, or keyword..."
                  className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none bg-slate-50/60 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-orange-500 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    title="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort & Auto-sync badge */}
              <div className="flex items-center gap-2 shrink-0 justify-between sm:justify-end flex-wrap">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "latest" | "vacancies")}
                    className="bg-transparent text-[11px] font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                    aria-label="Sort jobs"
                  >
                    <option value="latest" className="dark:bg-slate-900">
                      Latest Updates
                    </option>
                    <option value="vacancies" className="dark:bg-slate-900">
                      Most Vacancies
                    </option>
                  </select>
                </div>

                {isLiveSyncing ? (
                  <span className="text-[11px] text-orange-600 dark:text-orange-400 font-semibold flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 dark:bg-orange-500/15 rounded-xl border border-orange-200 dark:border-orange-500/30 animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" />
                    Syncing...
                  </span>
                ) : liveUpdateTime ? (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-500/15 rounded-xl border border-emerald-200 dark:border-emerald-500/30">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    Auto-Synced ({liveUpdateTime})
                  </span>
                ) : null}

                <button
                  onClick={fetchLiveUpdates}
                  disabled={isLiveSyncing}
                  className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 p-2 rounded-xl transition cursor-pointer"
                  title="Refresh latest vacancies now"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${isLiveSyncing ? "animate-spin" : ""}`} />
                </button>
              </div>
            </div>

            {/* Active Query Status */}
            <div className="flex items-center justify-between mb-4 px-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Showing <strong className="text-slate-900 dark:text-white">{filteredJobs.length}</strong> verified vacancies
                {searchQuery && (
                  <span>
                    {" "}
                    for &ldquo;<strong className="text-orange-600 dark:text-orange-400">{searchQuery}</strong>&rdquo;
                  </span>
                )}
              </span>

              {(selectedCategory !== "All" || selectedQualification !== "All" || searchQuery || selectedState !== "All" || selectedStatus !== "All") && (
                <button
                  onClick={handleResetFilters}
                  className="text-xs text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-semibold cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Unified Jobs Cards */}
            {filteredJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredJobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
                <Briefcase className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                  No recruitment notices match your criteria
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-5">
                  Try clearing some filters or searching with a different keyword like &quot;RRB&quot;, &quot;Graduate&quot;, or &quot;SSC&quot;.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="bg-orange-600 text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer hover:bg-orange-700"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
