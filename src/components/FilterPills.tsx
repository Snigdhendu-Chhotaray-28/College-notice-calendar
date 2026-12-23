import {
  CalendarDays,
  CalendarCheck2,
  Clock3,
  CalendarRange,
  CalendarClock,
} from 'lucide-react';
import type { TimeRangeFilter } from '../types/task';

interface FilterPillsProps {
  selectedRange: TimeRangeFilter;
  onRangeChange: (range: TimeRangeFilter) => void;
  counts: Record<TimeRangeFilter, number>;
}

interface PillConfig {
  key: TimeRangeFilter;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PILLS: PillConfig[] = [
  { key: 'ALL_UPCOMING', label: 'All Upcoming', icon: CalendarDays },
  { key: 'TOMORROW', label: 'Tomorrow', icon: Clock3 },
  { key: 'NEXT_2_DAYS', label: 'Next 2 Days', icon: CalendarCheck2 },
  { key: 'THIS_WEEK', label: 'This Week', icon: CalendarRange },
  { key: 'NEXT_WEEK', label: 'Next Week', icon: CalendarClock },
];

export function FilterPills({
  selectedRange,
  onRangeChange,
  counts,
}: FilterPillsProps) {
  return (
    <div className="w-full">
      {/* Horizontally scrollable container with hidden scrollbars for mobile screens */}
      <div className="overflow-x-auto no-scrollbar flex items-center gap-2 py-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        {PILLS.map(({ key, label, icon: Icon }) => {
          const isActive = selectedRange === key;
          const count = counts[key] ?? 0;

          return (
            <button
              key={key}
              type="button"
              onClick={() => onRangeChange(key)}
              className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 px-3.5 sm:px-4 h-11 md:h-10 rounded-xl text-xs md:text-sm transition-all select-none active:scale-95 ${
                isActive
                  ? 'bg-indigo-600 text-white font-semibold shadow-sm shadow-indigo-200 ring-2 ring-indigo-600/30'
                  : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50/90 border border-slate-200 shadow-2xs font-medium'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400'
                }`}
              />
              <span>{label}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold transition-colors ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 text-slate-600 border border-slate-200/60'
                }`}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
