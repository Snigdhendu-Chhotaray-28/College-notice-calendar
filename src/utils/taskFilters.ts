import {
  addDays,
  addWeeks,
  endOfDay,
  endOfWeek,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfWeek,
} from 'date-fns';
import type { TaskFilterOptions, TaskItem, TimeRangeFilter } from '../types/task';

/**
 * Checks if a task is intended for a given student roll number.
 * Returns true if the task audience is 'ALL' or if the roll number falls within [rollStart, rollEnd].
 * If rollNumber is null or undefined, returns true (no filter applied).
 */
export function matchesRollNumber(
  task: TaskItem,
  rollNumber?: number | null
): boolean {
  if (rollNumber === null || rollNumber === undefined) {
    return true;
  }

  if (task.audienceType === 'ALL') {
    return true;
  }

  if (
    task.audienceType === 'RANGE' &&
    typeof task.rollStart === 'number' &&
    typeof task.rollEnd === 'number'
  ) {
    return rollNumber >= task.rollStart && rollNumber <= task.rollEnd;
  }

  return false;
}

/**
 * Checks if a specific Date falls within the given TimeRangeFilter relative to a reference date.
 */
export function isDateInTimeRange(
  date: Date,
  timeRange: TimeRangeFilter,
  referenceDate: Date = new Date()
): boolean {
  const refToday = startOfDay(referenceDate);
  const target = startOfDay(date);

  switch (timeRange) {
    case 'ALL_UPCOMING': {
      // Any date from today onwards
      return target.getTime() >= refToday.getTime();
    }

    case 'TOMORROW': {
      const tomorrow = addDays(refToday, 1);
      return isSameDay(target, tomorrow);
    }

    case 'NEXT_2_DAYS': {
      // From today up to 2 days ahead (inclusive)
      const maxDate = endOfDay(addDays(refToday, 2));
      return (
        target.getTime() >= refToday.getTime() &&
        target.getTime() <= maxDate.getTime()
      );
    }

    case 'THIS_WEEK': {
      // Monday 00:00:00 to Sunday 23:59:59 of current week
      const start = startOfWeek(refToday, { weekStartsOn: 1 });
      const end = endOfWeek(refToday, { weekStartsOn: 1 });
      return isWithinInterval(target, { start, end });
    }

    case 'NEXT_WEEK': {
      // Monday 00:00:00 to Sunday 23:59:59 of next week
      const nextWeekRef = addWeeks(refToday, 1);
      const start = startOfWeek(nextWeekRef, { weekStartsOn: 1 });
      const end = endOfWeek(nextWeekRef, { weekStartsOn: 1 });
      return isWithinInterval(target, { start, end });
    }

    default:
      return true;
  }
}

/**
 * Checks if a task targetDate matches the given time range relative to a reference date.
 */
export function matchesTimeRange(
  task: TaskItem,
  timeRange: TimeRangeFilter,
  referenceDate: Date = new Date()
): boolean {
  return isDateInTimeRange(parseISO(task.targetDate), timeRange, referenceDate);
}

/**
 * Filter task list by student roll number.
 */
export function filterTasksByRoll(
  tasks: TaskItem[],
  rollNumber?: number | null
): TaskItem[] {
  return tasks.filter((task) => matchesRollNumber(task, rollNumber));
}

/**
 * Filter task list by time range.
 */
export function filterTasksByTimeRange(
  tasks: TaskItem[],
  timeRange: TimeRangeFilter,
  referenceDate: Date = new Date()
): TaskItem[] {
  return tasks.filter((task) =>
    matchesTimeRange(task, timeRange, referenceDate)
  );
}

/**
 * Composite filter supporting roll number, time range, category, and text search.
 */
export function filterTasks(
  tasks: TaskItem[],
  options: TaskFilterOptions,
  referenceDate: Date = new Date()
): TaskItem[] {
  return tasks.filter((task) => {
    // Roll number check
    if (!matchesRollNumber(task, options.rollNumber)) {
      return false;
    }

    // Time range check
    if (
      options.timeRange &&
      !matchesTimeRange(task, options.timeRange, referenceDate)
    ) {
      return false;
    }

    // Category filter
    if (
      options.category &&
      options.category !== 'ALL' &&
      task.category !== options.category
    ) {
      return false;
    }

    // Optional search query
    if (options.searchQuery && options.searchQuery.trim() !== '') {
      const q = options.searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description.toLowerCase().includes(q);
      const matchNotice = task.rawNotice.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchNotice) {
        return false;
      }
    }

    return true;
  });
}
