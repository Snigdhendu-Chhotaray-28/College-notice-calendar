import { useState } from 'react';
import { format, isToday, isTomorrow } from 'date-fns';
import {
  Clock,
  Users,
  FileText,
  ChevronDown,
  ChevronUp,
  CalendarCheck2,
  CalendarX2,
  Tag,
  Sparkles,
  User,
} from 'lucide-react';
import type { TaskCategory, TaskItem, TimeRangeFilter } from '../types/task';
import { matchesRollNumber } from '../utils/taskFilters';

interface TaskPanelProps {
  selectedDate: Date;
  rollNumber: number | null;
  tasks: TaskItem[];
  activeTimeRange: TimeRangeFilter;
  viewMode?: 'DATE' | 'HORIZON';
  onToggleViewMode?: () => void;
}

export function TaskPanel({
  selectedDate,
  rollNumber,
  tasks,
  activeTimeRange,
  viewMode = 'DATE',
  onToggleViewMode,
}: TaskPanelProps) {
  const [expandedNoticeIds, setExpandedNoticeIds] = useState<Set<string>>(
    new Set()
  );

  const toggleNotice = (id: string) => {
    setExpandedNoticeIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');

  // Filter tasks based on viewMode:
  // If viewMode === 'DATE': tasks for the selected date & rollNumber
  // If viewMode === 'HORIZON': tasks for the active quick-filter & rollNumber
  const matchingTasks = tasks.filter((task) => {
    if (!matchesRollNumber(task, rollNumber)) {
      return false;
    }
    if (viewMode === 'DATE') {
      return task.targetDate === selectedDateStr;
    }
    return true; // when viewing horizon, tasks passed in are already filtered
  });

  const getCategoryStyles = (category: TaskCategory) => {
    switch (category) {
      case 'CLASS':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'SUBMISSION':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'EXAM':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'EVENT':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const formatAudienceTag = (task: TaskItem) => {
    if (task.audienceType === 'ALL') {
      return 'Everyone';
    }
    const rangeText = `Roll ${task.rollStart}–${task.rollEnd}`;
    const groupText =
      task.groups && task.groups.length > 0
        ? ` • Group ${task.groups.join(', ')}`
        : '';
    return `${rangeText}${groupText}`;
  };

  const getRelativeDateHeader = () => {
    if (isToday(selectedDate)) return 'Today';
    if (isTomorrow(selectedDate)) return 'Tomorrow';
    return format(selectedDate, 'EEE, MMM d');
  };

  return (
    <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 flex flex-col h-full overflow-hidden">
      {/* Panel Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                {viewMode === 'DATE' ? getRelativeDateHeader() : 'Active Horizon'}
              </span>
              <span className="text-slate-300">•</span>
              <span className="text-xs text-slate-500 font-medium">
                {format(selectedDate, 'MMMM d, yyyy')}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              {viewMode === 'DATE'
                ? 'Scheduled Notices & Tasks'
                : `${activeTimeRange.replace('_', ' ')} Tasks`}
            </h3>
          </div>

          {/* Active Roll Badge */}
          <div className="flex flex-col items-end gap-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 text-indigo-900 border border-indigo-200 shadow-2xs">
              <User className="w-3.5 h-3.5 text-indigo-600" />
              <span>
                {rollNumber !== null ? `Roll #${rollNumber}` : 'All Students'}
              </span>
            </span>

            {onToggleViewMode && activeTimeRange !== 'ALL_UPCOMING' && (
              <button
                type="button"
                onClick={onToggleViewMode}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline underline-offset-2 transition-colors"
              >
                {viewMode === 'DATE'
                  ? `Show all ${activeTimeRange.replace('_', ' ')}`
                  : 'Focus Selected Date'}
              </button>
            )}
          </div>
        </div>

        {/* Task Counter Summary */}
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200/60">
          <span className="flex items-center gap-1">
            <CalendarCheck2 className="w-3.5 h-3.5 text-indigo-500" />
            <span>
              {matchingTasks.length} notice
              {matchingTasks.length !== 1 ? 's' : ''} for your roll
            </span>
          </span>

          {viewMode === 'DATE' && (
            <span className="font-mono text-[11px] text-slate-400">
              {selectedDateStr}
            </span>
          )}
        </div>
      </div>

      {/* Task Cards Container */}
      <div className="p-4 sm:p-5 flex-1 overflow-y-auto space-y-3.5 max-h-[640px] md:max-h-[720px]">
        {matchingTasks.length === 0 ? (
          // Clean Empty State
          <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 mb-3 shadow-2xs">
              <CalendarX2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              No tasks for this date
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-[240px] leading-relaxed">
              {rollNumber !== null
                ? `No deadlines or announcements scheduled for Roll #${rollNumber} on this day.`
                : 'No notices or tasks scheduled for this date.'}
            </p>
            <div className="mt-4 text-[11px] text-indigo-600 font-medium bg-white px-3 py-1 rounded-full border border-indigo-100 shadow-2xs">
              💡 Tip: Click dates highlighted with task badges.
            </div>
          </div>
        ) : (
          // List of Task Cards
          matchingTasks.map((task) => {
            const isNoticeOpen = expandedNoticeIds.has(task.id);
            const isMandatoryItem =
              task.id === 'task-tomorrow-a' || task.id === 'task-tomorrow-b';

            return (
              <div
                key={task.id}
                className={`bg-white rounded-xl p-4 border transition-all hover:shadow-sm ${
                  isMandatoryItem
                    ? 'border-indigo-200/90 ring-1 ring-indigo-500/10'
                    : 'border-slate-200/90'
                }`}
              >
                {/* Meta Row: Time Badge + Category + Audience Tag */}
                <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                  {/* Time Badge */}
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-900 text-white shadow-2xs">
                    <Clock className="w-3 h-3 text-indigo-300" />
                    <span>{task.time}</span>
                  </span>

                  {/* Category Tag */}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold border ${getCategoryStyles(
                      task.category
                    )}`}
                  >
                    <Tag className="w-3 h-3" />
                    <span>{task.category}</span>
                  </span>

                  {/* Audience Tag: "Everyone" vs "Roll 25–39 • Group 4, 5" */}
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      task.audienceType === 'ALL'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-amber-50 text-amber-900 border-amber-200'
                    }`}
                  >
                    <Users className="w-3 h-3" />
                    <span>{formatAudienceTag(task)}</span>
                  </span>

                  {isMandatoryItem && (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Sparkles className="w-2.5 h-2.5" />
                      Test Scenario
                    </span>
                  )}
                </div>

                {/* Task Title */}
                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                  {task.title}
                </h4>

                {/* Task Description */}
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {task.description}
                </p>

                {/* Collapsible View Original Notice Toggle */}
                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleNotice(task.id)}
                    className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>
                      {isNoticeOpen
                        ? 'Hide Original Notice'
                        : 'View Original Notice'}
                    </span>
                    {isNoticeOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </button>

                  {/* Collapsible Notice Content */}
                  {isNoticeOpen && (
                    <div className="mt-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200/90 text-xs text-slate-700 font-mono leading-relaxed">
                      <div className="text-[10px] uppercase font-bold text-slate-400 mb-1">
                        Source Circular / WhatsApp Notice:
                      </div>
                      "{task.rawNotice}"
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
