import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  format,
  addMonths,
  subMonths,
} from 'date-fns';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Sparkles,
} from 'lucide-react';
import type { TaskItem, TimeRangeFilter } from '../types/task';
import { matchesRollNumber, isDateInTimeRange } from '../utils/taskFilters';

interface NoticeCalendarProps {
  currentMonth: Date;
  onMonthChange: (month: Date) => void;
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  tasks: TaskItem[];
  rollNumber: number | null;
  activeTimeRange: TimeRangeFilter;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function NoticeCalendar({
  currentMonth,
  onMonthChange,
  selectedDate,
  onSelectDate,
  tasks,
  rollNumber,
  activeTimeRange,
}: NoticeCalendarProps) {
  // Compute monthly grid (Monday to Sunday)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const handlePrevMonth = () => {
    onMonthChange(subMonths(currentMonth, 1));
  };

  const handleNextMonth = () => {
    onMonthChange(addMonths(currentMonth, 1));
  };

  const handleTodayClick = () => {
    const today = new Date();
    onMonthChange(today);
    onSelectDate(today);
  };

  // Pre-filter tasks for the active roll number
  const applicableTasks = tasks.filter((t) => matchesRollNumber(t, rollNumber));

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden flex flex-col">
      {/* Calendar Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <p className="text-xs text-slate-500">
              {activeTimeRange !== 'ALL_UPCOMING' ? (
                <span className="text-indigo-600 font-medium inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Showing {activeTimeRange.replace('_', ' ')} horizon
                </span>
              ) : (
                'Interactive Notice Schedule'
              )}
            </p>
          </div>
        </div>

        {/* Navigation Controls: Prev, Today, Next */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous Month"
            className="h-9 px-2.5 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 active:scale-95 transition-all text-xs font-semibold gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <button
            type="button"
            onClick={handleTodayClick}
            className="h-9 px-3.5 rounded-xl border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 active:scale-95 transition-all text-xs font-semibold"
          >
            Today
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next Month"
            className="h-9 px-2.5 flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 active:scale-95 transition-all text-xs font-semibold gap-1"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday Header Row (Mon - Sun) */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70 text-center">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-2.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 7-Column Monthly Calendar Grid */}
      <div className="grid grid-cols-7 divide-x divide-y divide-slate-100/90 bg-slate-50/40">
        {days.map((day) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isSelected = isSameDay(day, selectedDate);
          const isTodayDate = isToday(day);
          const dateKey = format(day, 'yyyy-MM-dd');

          // Count tasks for this cell for active roll number
          const dayTasks = applicableTasks.filter((t) => t.targetDate === dateKey);
          const taskCount = dayTasks.length;

          // Check if date matches active quick-filter
          const isFilterActive = activeTimeRange !== 'ALL_UPCOMING';
          const isInRange = isDateInTimeRange(day, activeTimeRange);

          // Dim cell if a specific quick-filter is active and this date is outside
          const isDimmed = isFilterActive && !isInRange;

          // Highlight background if in range
          const isHighlightedRange = isFilterActive && isInRange && !isSelected;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`text-left p-1.5 sm:p-2 transition-all relative flex flex-col justify-between select-none group min-h-[52px] md:min-h-[92px] ${
                isSelected
                  ? 'bg-indigo-600 text-white shadow-md z-10 ring-2 ring-indigo-600 ring-offset-1'
                  : isHighlightedRange
                  ? 'bg-indigo-50/70 border border-indigo-200/90 hover:bg-indigo-100/70'
                  : isCurrentMonth
                  ? 'bg-white hover:bg-slate-50/90'
                  : 'bg-slate-50/60 hover:bg-slate-100/80'
              } ${isDimmed ? 'opacity-40 hover:opacity-90' : 'opacity-100'}`}
            >
              {/* Date Header inside cell */}
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs sm:text-sm font-semibold rounded-full w-6 h-6 flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'text-white font-bold'
                      : isTodayDate
                      ? 'ring-2 ring-indigo-500 text-indigo-700 font-bold bg-indigo-50'
                      : isCurrentMonth
                      ? 'text-slate-800'
                      : 'text-slate-400'
                  }`}
                >
                  {format(day, 'd')}
                </span>

                {/* Today indicator label on desktop */}
                {isTodayDate && !isSelected && (
                  <span className="hidden md:inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded border border-indigo-100">
                    Today
                  </span>
                )}
              </div>

              {/* Task Count Badges */}
              {taskCount > 0 && (
                <div className="w-full mt-auto pt-1">
                  {/* Desktop: Pill Badge inside cell (min-h-[92px]) */}
                  <div
                    className={`hidden md:flex items-center justify-between px-2 py-1 rounded-lg text-xs font-semibold tracking-tight transition-colors shadow-2xs ${
                      isSelected
                        ? 'bg-white text-indigo-900 shadow-xs'
                        : 'bg-indigo-50 text-indigo-700 border border-indigo-200/70 group-hover:bg-indigo-100'
                    }`}
                  >
                    <span>
                      {taskCount} {taskCount === 1 ? 'Task' : 'Tasks'}
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-indigo-600' : 'bg-indigo-500'
                      }`}
                    />
                  </div>

                  {/* Mobile: Compact Numeric Badge beneath date number (min-h-[52px]) */}
                  <div className="md:hidden flex justify-center">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold shadow-2xs ${
                        isSelected
                          ? 'bg-white text-indigo-700'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {taskCount}
                    </span>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
