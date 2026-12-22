"use client";

import { useState } from "react";
import { SlidersHorizontal, RotateCcw, ChevronDown } from "lucide-react";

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
    { label: "All sectors", value: "All" },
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
    { label: "Any", value: "All" },
    { label: "Open now", value: "OPEN" },
    { label: "Closing Soon", value: "CLOSING_SOON" },
    { label: "Closed", value: "CLOSED" },
  ];

  // Collapsed by default on mobile so job listings are visible without scrolling past every filter
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasActiveFilters =
    selectedCategory !== "All" ||
    selectedQualification !== "All" ||
    selectedState !== "All" ||
    selectedStatus !== "All";

  const heading = "text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-2";
  const option = (active: boolean) =>
    `w-full text-left px-2.5 py-1.5 rounded-md text-sm transition-colors cursor-pointer ${
      active
        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium"
        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
    }`;

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 lg:border-0 lg:bg-transparent lg:dark:bg-transparent">
      <div className="flex items-center justify-between px-4 py-3 lg:p-0 lg:pb-3">
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          className="flex items-center gap-2 text-sm font-medium text-zinc-900 dark:text-white cursor-pointer lg:cursor-default"
        >
          <SlidersHorizontal className="w-4 h-4 text-zinc-500" />
          Filters
          <span className="text-zinc-500 dark:text-zinc-400 font-normal tabular-nums">{totalFilteredCount} results</span>
          <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform lg:hidden ${mobileOpen ? "rotate-180" : ""}`} />
        </button>

        {hasActiveFilters && (
          <button
            onClick={onReset}
            className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        )}
      </div>

      <div className={`${mobileOpen ? "block" : "hidden"} lg:block px-4 pb-4 lg:p-0 space-y-6`}>
        <div>
          <h4 className={heading}>Sector</h4>
          <div className="space-y-0.5">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => onSelectCategory(cat.value)}
                aria-pressed={selectedCategory === cat.value}
                className={option(selectedCategory === cat.value)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className={heading}>Qualification</h4>
          <div className="flex flex-wrap gap-1.5">
            {qualifications.map((qual) => (
              <button
                key={qual}
                onClick={() => onSelectQualification(qual)}
                aria-pressed={selectedQualification === qual}
                className={`h-7 px-2.5 rounded-full text-[13px] border transition-colors cursor-pointer ${
                  selectedQualification === qual
                    ? "bg-zinc-900 border-zinc-900 text-white dark:bg-white dark:border-white dark:text-zinc-900"
                    : "border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {qual}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="state-filter" className={`block ${heading}`}>State</label>
          <select
            id="state-filter"
            value={selectedState}
            onChange={(e) => onSelectState(e.target.value)}
            className="w-full h-9 text-sm bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md px-2.5 text-zinc-900 dark:text-zinc-100 cursor-pointer"
          >
            {states.map((st) => (
              <option key={st} value={st}>
                {st === "All" ? "All states" : st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <h4 className={heading}>Application window</h4>
          <div className="space-y-0.5">
            {statuses.map((st) => (
              <button
                key={st.value}
                onClick={() => onSelectStatus(st.value)}
                aria-pressed={selectedStatus === st.value}
                className={option(selectedStatus === st.value)}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
