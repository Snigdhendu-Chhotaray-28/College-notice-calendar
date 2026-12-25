import { useState, useMemo, useEffect } from 'react';
import { addDays, addWeeks, startOfWeek, parseISO } from 'date-fns';
import {
  AlertCircle,
  Search,
  Tag,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';
import type { TaskCategory, TaskItem, TimeRangeFilter } from './types/task';
import { mockTasks } from './data/mockTasks';
import { filterTasks } from './utils/taskFilters';
import { Navbar } from './components/Navbar';
import { FilterPills } from './components/FilterPills';
import { NoticeCalendar } from './components/NoticeCalendar';
import { TaskPanel } from './components/TaskPanel';
import { PostNoticeModal } from './components/PostNoticeModal';
import { QuickMessageInput } from './components/QuickMessageInput';

const ROLL_STORAGE_KEY = 'campussync_roll_number';
const TASKS_STORAGE_KEY = 'campussync_custom_tasks';

export default function App() {
  // Initialize roll from localStorage, defaulting to 17 for quick scenario verification
  const [selectedRoll, setSelectedRoll] = useState<number | null>(() => {
    const saved = localStorage.getItem(ROLL_STORAGE_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 17;
  });

  // Load custom tasks from localStorage
  const [customTasks, setCustomTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Ignore parse error
    }
    return [];
  });

  // Modal open/close state
  const [isPostModalOpen, setIsPostModalOpen] = useState<boolean>(false);

  // Calendar month state
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  // Selected date state (defaults to tomorrow where the mandatory scenario lives)
  const [selectedDate, setSelectedDate] = useState<Date>(() =>
    addDays(new Date(), 1)
  );

  const [selectedTimeRange, setSelectedTimeRange] =
    useState<TimeRangeFilter>('ALL_UPCOMING');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [panelViewMode, setPanelViewMode] = useState<'DATE' | 'HORIZON'>('DATE');

  // Combined tasks list (Mock + User-Posted custom tasks)
  const allTasks = useMemo(() => {
    return [...mockTasks, ...customTasks];
  }, [customTasks]);

  // Sync roll number to localStorage
  useEffect(() => {
    if (selectedRoll !== null) {
      localStorage.setItem(ROLL_STORAGE_KEY, selectedRoll.toString());
    } else {
      localStorage.removeItem(ROLL_STORAGE_KEY);
    }
  }, [selectedRoll]);

  // Handler for publishing newly parsed tasks
  const handlePublishTasks = (newTasks: TaskItem[]) => {
    const updatedCustom = [...customTasks, ...newTasks];
    setCustomTasks(updatedCustom);
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedCustom));

    // Focus calendar and task panel on the date of the first new task
    if (newTasks.length > 0 && newTasks[0].targetDate) {
      try {
        const targetDateObj = parseISO(newTasks[0].targetDate);
        setSelectedDate(targetDateObj);
        setCurrentMonth(targetDateObj);
        setSelectedTimeRange('ALL_UPCOMING');
        setPanelViewMode('DATE');
      } catch {
        // Fallback to current selectedDate
      }
    }
  };

  // Handler for undoing recently quick-added tasks
  const handleUndoTasks = (taskIds: string[]) => {
    const idSet = new Set(taskIds);
    const updatedCustom = customTasks.filter((t) => !idSet.has(t.id));
    setCustomTasks(updatedCustom);
    if (updatedCustom.length > 0) {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedCustom));
    } else {
      localStorage.removeItem(TASKS_STORAGE_KEY);
    }
  };

  // When time range filter changes, intelligently focus calendar on that range
  const handleRangeChange = (range: TimeRangeFilter) => {
    setSelectedTimeRange(range);
    const today = new Date();

    if (range === 'TOMORROW') {
      const tomorrow = addDays(today, 1);
      setSelectedDate(tomorrow);
      setCurrentMonth(tomorrow);
      setPanelViewMode('DATE');
    } else if (range === 'NEXT_WEEK') {
      const nextWeekTuesday = addDays(
        startOfWeek(addWeeks(today, 1), { weekStartsOn: 1 }),
        1
      );
      setSelectedDate(nextWeekTuesday);
      setCurrentMonth(nextWeekTuesday);
      setPanelViewMode('DATE');
    } else if (range === 'NEXT_2_DAYS') {
      const day2 = addDays(today, 2);
      setSelectedDate(day2);
      setCurrentMonth(day2);
      setPanelViewMode('DATE');
    }
  };

  // Base tasks filtered by roll, category, search
  const visibleTasks = useMemo(() => {
    return filterTasks(
      allTasks,
      {
        rollNumber: selectedRoll,
        category: selectedCategory,
        searchQuery,
      },
      new Date()
    );
  }, [allTasks, selectedRoll, selectedCategory, searchQuery]);

  // Tasks specifically matching the active time range (for HORIZON panel view mode)
  const horizonTasks = useMemo(() => {
    return filterTasks(
      allTasks,
      {
        rollNumber: selectedRoll,
        timeRange: selectedTimeRange,
        category: selectedCategory,
        searchQuery,
      },
      new Date()
    );
  }, [allTasks, selectedRoll, selectedTimeRange, selectedCategory, searchQuery]);

  // Dynamic counts for each time range tab under current roll
  const timeRangeCounts = useMemo(() => {
    const ranges: TimeRangeFilter[] = [
      'ALL_UPCOMING',
      'TOMORROW',
      'NEXT_2_DAYS',
      'THIS_WEEK',
      'NEXT_WEEK',
    ];
    const counts: Record<TimeRangeFilter, number> = {
      ALL_UPCOMING: 0,
      TOMORROW: 0,
      NEXT_2_DAYS: 0,
      THIS_WEEK: 0,
      NEXT_WEEK: 0,
    };

    ranges.forEach((range) => {
      counts[range] = filterTasks(
        allTasks,
        {
          rollNumber: selectedRoll,
          timeRange: range,
          category: selectedCategory,
        },
        new Date()
      ).length;
    });

    return counts;
  }, [allTasks, selectedRoll, selectedCategory]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100/60 to-indigo-50/30 flex flex-col antialiased">
      {/* Top Navigation Bar with working + Post Notice trigger */}
      <Navbar
        rollNumber={selectedRoll}
        onRollNumberChange={setSelectedRoll}
        onPostNoticeClick={() => setIsPostModalOpen(true)}
      />

      {/* Main Responsive Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-6 space-y-5">
        {/* Quick Filter Horizontal Scroll Bar */}
        <section>
          <FilterPills
            selectedRange={selectedTimeRange}
            onRangeChange={handleRangeChange}
            counts={timeRangeCounts}
          />
        </section>

        {/* Inline Quick Add Message Section */}
        <QuickMessageInput
          onAddTasks={handlePublishTasks}
          onUndoLastAdd={handleUndoTasks}
        />

        {/* Mandatory Scenario Verification Bar */}
        <div className="bg-white rounded-2xl p-4 shadow-xs border-l-4 border-l-indigo-600 border border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900 mr-1.5">
                  Scenario Check (Tomorrow 09:30 AM):
                </span>
                <span>
                  Roll <strong>#17</strong> sees 1 task (Attendance), while Roll{' '}
                  <strong>#28</strong> sees 2 tasks (+ Report & PPT Check for 25–39). Click{' '}
                  <strong>"+ Post Notice"</strong> above to test parsing custom circulars!
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs shrink-0 pl-6 sm:pl-0">
              <span className="text-slate-500">Active:</span>
              <span
                className={`font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                  selectedRoll === 28
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : selectedRoll === 17
                    ? 'bg-blue-50 text-blue-800 border-blue-200'
                    : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3 h-3 text-indigo-600" />
                {selectedRoll !== null ? `Roll #${selectedRoll}` : 'All Students'}
              </span>

              {customTasks.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomTasks([]);
                    localStorage.removeItem(TASKS_STORAGE_KEY);
                  }}
                  className="text-[11px] text-slate-400 hover:text-rose-600 underline underline-offset-2 ml-2 transition-colors"
                  title="Clear user-posted notices"
                >
                  Clear Custom ({customTasks.length})
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Category & Search Bar */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-xs border border-slate-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
            {(['ALL', 'CLASS', 'SUBMISSION', 'EXAM', 'EVENT'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          {/* Search Input & Action */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notices, exams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1 text-xs md:text-sm border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 bg-white"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsPostModalOpen(true)}
              className="h-8 px-2.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold rounded-lg text-xs flex items-center gap-1 sm:hidden transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>
          </div>
        </div>

        {/* Split-Screen Workspace: 8 cols Calendar, 4 cols Task Details Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* Left Column: Interactive Monthly Calendar (8 columns on lg+) */}
          <div className="lg:col-span-8">
            <NoticeCalendar
              currentMonth={currentMonth}
              onMonthChange={setCurrentMonth}
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setPanelViewMode('DATE');
              }}
              tasks={visibleTasks}
              rollNumber={selectedRoll}
              activeTimeRange={selectedTimeRange}
            />
          </div>

          {/* Right Column: Task Details Panel (4 columns on lg+) */}
          <div className="lg:col-span-4">
            <TaskPanel
              selectedDate={selectedDate}
              rollNumber={selectedRoll}
              tasks={panelViewMode === 'DATE' ? visibleTasks : horizonTasks}
              activeTimeRange={selectedTimeRange}
              viewMode={panelViewMode}
              onToggleViewMode={() =>
                setPanelViewMode((prev) => (prev === 'DATE' ? 'HORIZON' : 'DATE'))
              }
            />
          </div>
        </div>
      </main>

      {/* Post Notice Responsive Modal */}
      <PostNoticeModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onPublishTasks={handlePublishTasks}
      />
    </div>
  );
}
