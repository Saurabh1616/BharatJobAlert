"use client";

import { useState } from "react";
import { Filter, RotateCcw, MapPin, Building, GraduationCap, Clock, ChevronDown } from "lucide-react";

interface FilterSidebarProps {
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedQualification: string;
  onSelectQualification: (qual: string) => void;
  selectedState: string;
  onSelectState: (state: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  onReset: () => void;
  totalFilteredCount: number;
}

export default function FilterSidebar({
  selectedCategory,
  onSelectCategory,
  selectedQualification,
  onSelectQualification,
  selectedState,
  onSelectState,
  selectedStatus,
  onSelectStatus,
  onReset,
  totalFilteredCount,
}: FilterSidebarProps) {
  const categories: { label: string; value: string }[] = [
    { label: "All Categories", value: "All" },
    { label: "Central Govt", value: "Central Govt" },
    { label: "Railways (RRB)", value: "Railways" },
    { label: "Banking & Finance", value: "Banking" },
    { label: "Defence & Armed Forces", value: "Defence" },
    { label: "Police Recruitment", value: "Police" },
    { label: "State Govt & PSC", value: "State Govt / PSC" },
    { label: "PSU & Research Labs", value: "PSU / Research" },
  ];

  const qualifications: string[] = [
    "All",
    "10th Pass",
    "12th Pass",
    "Graduate",
    "B.E./B.Tech",
    "Diploma",
    "ITI",
  ];

  const states: string[] = [
    "All",
    "All India",
    "Madhya Pradesh",
    "Uttar Pradesh",
    "Rajasthan",
    "Chhattisgarh",
    "Jharkhand",
    "Karnataka",
    "Tamil Nadu",
    "Delhi",
  ];

  const statuses: { label: string; value: string }[] = [
    { label: "All Statuses", value: "All" },
    { label: "Currently Open", value: "OPEN" },
    { label: "Closing Soon", value: "CLOSING_SOON" },
  ];

  // Collapsed by default on mobile so job listings are visible without scrolling past every filter
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedQualification !== "All" ||
    selectedState !== "All" ||
    selectedStatus !== "All";

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 lg:p-5 shadow-xs transition-colors">
      {/* Header */}
      <div className={`flex items-center justify-between lg:pb-4 lg:border-b border-slate-100 dark:border-slate-800 ${mobileOpen ? "pb-4 border-b" : ""}`}>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          className="flex items-center gap-2 cursor-pointer lg:cursor-default"
        >
          <Filter className="w-4 h-4 text-orange-600 dark:text-orange-400" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Refine Jobs</h3>
          <span className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs px-2 py-0.5 rounded-full font-semibold">
            {totalFilteredCount}
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform lg:hidden ${mobileOpen ? "rotate-180" : ""}`} />
        </button>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-300 font-medium cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        )}
      </div>

      <div className={`space-y-6 pt-5 ${mobileOpen ? "block" : "hidden"} lg:block`}>
        {/* Category Filter */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2.5">
            <Building className="w-3.5 h-3.5 text-slate-400" />
            Sector / Department
          </label>
          <div className="space-y-1">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => onSelectCategory(cat.value)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                  selectedCategory === cat.value
                    ? "bg-orange-50 dark:bg-orange-500/15 text-orange-800 dark:text-orange-300 font-semibold border border-orange-200 dark:border-orange-500/30"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span>{cat.label}</span>
                {selectedCategory === cat.value && (
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-600 dark:bg-orange-400" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Qualification Filter */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2.5">
            <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
            Education Criteria
          </label>
          <div className="flex flex-wrap gap-1.5">
            {qualifications.map((qual) => (
              <button
                key={qual}
                onClick={() => onSelectQualification(qual)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition cursor-pointer ${
                  selectedQualification === qual
                    ? "bg-slate-900 dark:bg-orange-600 text-white font-semibold"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {qual}
              </button>
            ))}
          </div>
        </div>

        {/* State / Region */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            State / Jurisdiction
          </label>
          <select
            value={selectedState}
            onChange={(e) => onSelectState(e.target.value)}
            className="w-full text-xs font-medium bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-orange-500 cursor-pointer"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === "All" ? "All States & Territories" : st}
              </option>
            ))}
          </select>
        </div>

        {/* Application Status */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            Application Window
          </label>
          <div className="space-y-1">
            {statuses.map((st) => (
              <button
                key={st.value}
                onClick={() => onSelectStatus(st.value)}
                className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                  selectedStatus === st.value
                    ? "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold border border-emerald-200 dark:border-emerald-500/30"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span>{st.label}</span>
                {selectedStatus === st.value && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
