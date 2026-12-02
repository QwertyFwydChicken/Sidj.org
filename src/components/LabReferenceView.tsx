import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { LAB_REFERENCE_ENTRIES } from '../data/labReference';
import { LabReferenceCategory } from '../types/reviewer';

const CATEGORY_TABS: { id: LabReferenceCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Reference' },
  { id: 'ranges', label: 'Normal Ranges' },
  { id: 'tubes', label: 'Order of Draw' },
  { id: 'westgard', label: 'Westgard QC' },
  { id: 'laws', label: 'Laws & Waste' },
];

export function LabReferenceView() {
  const [category, setCategory] = useState<LabReferenceCategory | 'all'>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LAB_REFERENCE_ENTRIES.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.value.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              High-Yield MedTech Lab Reference
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Quick board-exam tables for normal analyte ranges, phlebotomy order of draw, Westgard QC rules, and Philippine laws.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search analyte, tube, rule, RA..."
              aria-label="Search lab reference"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-teal-400"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reference Table / List */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No reference entries match "{query}".
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategory('all');
              }}
              className="mt-3 rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white dark:bg-teal-500 dark:text-slate-950"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.map((entry) => (
              <div
                key={entry.id}
                className="grid grid-cols-1 gap-2 py-4 first:pt-2 last:pb-0 md:grid-cols-12 md:items-baseline md:gap-4"
              >
                <div className="md:col-span-4">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {entry.subtitle}
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {entry.title}
                  </div>
                </div>
                <div className="md:col-span-3 font-mono text-xs font-semibold text-teal-800 tabular-nums dark:text-teal-300">
                  {entry.value}
                </div>
                <div className="md:col-span-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {entry.notes}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
