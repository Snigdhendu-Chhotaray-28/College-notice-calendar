import {
  addDays,
  addWeeks,
  format,
  getDaysInMonth,
  setDay,
  startOfDay,
  startOfWeek,
} from 'date-fns';
import type { AudienceType, TaskCategory, TaskItem } from '../types/task';

const MONTH_MAP: Record<string, number> = {
  january: 0,
  jan: 0,
  february: 1,
  feb: 1,
  march: 2,
  mar: 2,
  april: 3,
  apr: 3,
  may: 4,
  june: 5,
  jun: 5,
  july: 6,
  jul: 6,
  august: 7,
  aug: 7,
  september: 8,
  sept: 8,
  sep: 8,
  october: 9,
  oct: 9,
  november: 10,
  nov: 10,
  december: 11,
  dec: 11,
};

const MONTH_PATTERN =
  'january|jan|february|feb|march|mar|april|apr|may|june|jun|july|jul|august|aug|september|sept|sep|october|oct|november|nov|december|dec';

interface ExtractedTime {
  timeStr: string;
}

interface ExtractedDate {
  dateStr: string;
}

interface ExtractedRange {
  rollStart?: number;
  rollEnd?: number;
  groups?: number[];
}

/**
 * Standardize extracted time into a clean "HH:MM AM/PM" format.
 */
function normalizeTime(raw: string): string {
  const cleaned = raw.trim();
  // Match e.g. 9.30 am, 9:30 am, 9am, 09:30 AM, 14:00
  const match = cleaned.match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/i);
  if (!match) return '09:30 AM';

  let hour = parseInt(match[1], 10);
  const minute = match[2] ? match[2] : '00';
  const meridiem = match[3] ? match[3].toUpperCase() : null;

  if (meridiem) {
    if (meridiem === 'PM' && hour < 12) hour += 12;
    if (meridiem === 'AM' && hour === 12) hour = 0;
  }

  // Format as HH:MM AM/PM
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  const padHour = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;
  return `${padHour}:${minute} ${period}`;
}

/**
 * Extract time from text using common notice phrases.
 */
function extractTime(text: string): ExtractedTime {
  // Regex matches: 9.30 am, 10:00 AM, 2 pm, 11:15am, at 9.30am, 14:30
  const timeRegex =
    /(?:at\s+)?(\b\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm|AM|PM)\b|\b\d{1,2}:\d{2}\b)/i;
  const match = text.match(timeRegex);

  if (match) {
    return { timeStr: normalizeTime(match[1]) };
  }

  return { timeStr: '09:30 AM' };
}

/**
 * Helper to build a valid YYYY-MM-DD date string for a given year, month (0-11), and day.
 * Returns null if the day is invalid for that month.
 */
function buildValidDateStr(year: number, month: number, day: number): string | null {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  const maxDay = getDaysInMonth(new Date(year, month, 1));
  if (day > maxDay) return null;
  const parsed = new Date(year, month, day);
  return isNaN(parsed.getTime()) ? null : format(parsed, 'yyyy-MM-dd');
}

/**
 * Extract target date from text relative to referenceDate.
 * - If a month is mentioned with a date (e.g. "15 Jan", "January 15th"), uses that month & date.
 * - If only a date is mentioned without a month (e.g. "on 28th", "on 20"), uses the current month.
 */
function extractDate(text: string, referenceDate: Date = new Date()): ExtractedDate {
  const lower = text.toLowerCase();
  const ref = startOfDay(referenceDate);
  const currentYear = ref.getFullYear();
  const currentMonth = ref.getMonth();

  // 1a. Day + Month name (e.g., "15 Jan", "15th January", "20 of March 2027")
  const dayMonthRegex = new RegExp(
    `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MONTH_PATTERN})\\b(?:,?\\s*(\\d{4}))?`,
    'i'
  );
  const dayMonthMatch = text.match(dayMonthRegex);
  if (dayMonthMatch) {
    const day = parseInt(dayMonthMatch[1], 10);
    const month = MONTH_MAP[dayMonthMatch[2].toLowerCase()];
    const year = dayMonthMatch[3] ? parseInt(dayMonthMatch[3], 10) : currentYear;
    const validDate = buildValidDateStr(year, month, day);
    if (validDate) {
      return { dateStr: validDate };
    }
  }

  // 1b. Month name + Day (e.g., "Jan 15", "January 15th", "February 5, 2027")
  const monthDayRegex = new RegExp(
    `\\b(${MONTH_PATTERN})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s*(\\d{4}))?`,
    'i'
  );
  const monthDayMatch = text.match(monthDayRegex);
  if (monthDayMatch) {
    const month = MONTH_MAP[monthDayMatch[1].toLowerCase()];
    const day = parseInt(monthDayMatch[2], 10);
    const year = monthDayMatch[3] ? parseInt(monthDayMatch[3], 10) : currentYear;
    const validDate = buildValidDateStr(year, month, day);
    if (validDate) {
      return { dateStr: validDate };
    }
  }

  // 2. Explicit DD/MM or DD-MM format: e.g. 24/11 or 24/11/2026
  const explicitDateMatch = text.match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{4}))?\b/);
  if (explicitDateMatch) {
    const day = parseInt(explicitDateMatch[1], 10);
    const month = parseInt(explicitDateMatch[2], 10) - 1;
    const year = explicitDateMatch[3]
      ? parseInt(explicitDateMatch[3], 10)
      : currentYear;
    const validDate = buildValidDateStr(year, month, day);
    if (validDate) {
      return { dateStr: validDate };
    }
  }

  // 3. Relative day keywords
  if (lower.includes('day after tomorrow')) {
    return { dateStr: format(addDays(ref, 2), 'yyyy-MM-dd') };
  }

  if (lower.includes('tomorrow')) {
    return { dateStr: format(addDays(ref, 1), 'yyyy-MM-dd') };
  }

  if (lower.includes('today')) {
    return { dateStr: format(ref, 'yyyy-MM-dd') };
  }

  // 4. Next week day matching: e.g. "next monday", "next tuesday", "next friday"
  const nextDayMatch = lower.match(
    /next\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i
  );
  if (nextDayMatch) {
    const dayName = nextDayMatch[1].toLowerCase();
    const dayIndices: Record<string, number> = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
    };
    const targetDayIndex = dayIndices[dayName] ?? 1;
    const nextWeekStart = startOfWeek(addWeeks(ref, 1), { weekStartsOn: 1 });
    const computedDate = setDay(nextWeekStart, targetDayIndex, {
      weekStartsOn: 1,
    });
    return { dateStr: format(computedDate, 'yyyy-MM-dd') };
  }

  // 5. Weekday this week: e.g. "this friday", "on friday"
  const thisDayMatch = lower.match(
    /(?:this|on)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)/i
  );
  if (thisDayMatch) {
    const dayName = thisDayMatch[1].toLowerCase();
    const dayIndices: Record<string, number> = {
      sunday: 0,
      monday: 1,
      tuesday: 2,
      wednesday: 3,
      thursday: 4,
      friday: 5,
      saturday: 6,
    };
    const targetDayIndex = dayIndices[dayName] ?? 5;
    const computedDate = setDay(ref, targetDayIndex, { weekStartsOn: 1 });
    return { dateStr: format(computedDate, 'yyyy-MM-dd') };
  }

  // 6. Date number ONLY (no month mentioned) -> add to current month with mentioned date
  // Strip out non-date numeric mentions first so times, rolls, groups, and rooms don't interfere
  const cleanedForDay = text
    .replace(
      /(?:from\s+)?(?:roll|rolls|roll\s*no\.?|roll\s*number)\s*#?\s*\d{1,3}(?:\s*(?:-|to)\s*#?\d{1,3})?/gi,
      ' '
    )
    .replace(/(?:group|groups|batch)\s*[0-9\s,and&]+/gi, ' ')
    .replace(/(?:at\s+)?\b\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)\b/gi, ' ')
    .replace(/\b\d{1,2}:\d{2}\b/g, ' ')
    .replace(
      /\b(?:room|hall|lab|lh|audi|block|floor|sem|semester|year|phase|quiz|assignment)\s*(?:no\.?\s*)?-?\s*\d+/gi,
      ' '
    );

  // 6a. Ordinal day anywhere (e.g. "28th", "5th", "3rd", "1st")
  const ordinalDayMatch = cleanedForDay.match(/\b(\d{1,2})(?:st|nd|rd|th)\b/i);
  if (ordinalDayMatch) {
    const day = parseInt(ordinalDayMatch[1], 10);
    const validDate = buildValidDateStr(currentYear, currentMonth, day);
    if (validDate) {
      return { dateStr: validDate };
    }
  }

  // 6b. Prefixed date number (e.g. "on 28", "on the 20", "date 15", "by 29", "due 30")
  const prefixedDayMatch = cleanedForDay.match(
    /\b(?:on|date|dated|by|due|before)\s+(?:the\s+)?(\d{1,2})\b/i
  );
  if (prefixedDayMatch) {
    const day = parseInt(prefixedDayMatch[1], 10);
    const validDate = buildValidDateStr(currentYear, currentMonth, day);
    if (validDate) {
      return { dateStr: validDate };
    }
  }

  // Default: tomorrow if no date is detected
  return { dateStr: format(addDays(ref, 1), 'yyyy-MM-dd') };
}

/**
 * Extract roll numbers and groups from text.
 */
function extractAudience(text: string): ExtractedRange {
  let rollStart: number | undefined;
  let rollEnd: number | undefined;
  let groups: number[] | undefined;

  // Pattern for roll number range: e.g. "roll number 25 - 39", "rolls 10 to 20", "from roll 25-39"
  const rollMatch = text.match(
    /(?:(?:from\s+)?(?:roll|rolls|roll\s*no\.?|roll\s*number)\s*#?\s*)(\d{1,3})\s*(?:-|to)\s*#?(\d{1,3})/i
  );

  if (rollMatch) {
    rollStart = parseInt(rollMatch[1], 10);
    rollEnd = parseInt(rollMatch[2], 10);
  }

  // Pattern for groups: e.g. "Group 5 and 4", "Group 4, 5", "Groups: 1, 2, 3"
  const groupMatch = text.match(
    /(?:group|groups|batch)\s*([0-9\s,and&]+)/i
  );
  if (groupMatch) {
    const numbersInMatch = groupMatch[1].match(/\d+/g);
    if (numbersInMatch && numbersInMatch.length > 0) {
      groups = numbersInMatch.map((n) => parseInt(n, 10)).sort((a, b) => a - b);
    }
  }

  return { rollStart, rollEnd, groups };
}

/**
 * Infer task category based on keywords in sentence.
 */
function inferCategory(text: string): TaskCategory {
  const lower = text.toLowerCase();

  if (
    lower.includes('exam') ||
    lower.includes('quiz') ||
    lower.includes('test') ||
    lower.includes('viva') ||
    lower.includes('mid-term') ||
    lower.includes('assessment')
  ) {
    return 'EXAM';
  }

  if (
    lower.includes('submit') ||
    lower.includes('submission') ||
    lower.includes('report') ||
    lower.includes('ppt') ||
    lower.includes('presentation') ||
    lower.includes('project') ||
    lower.includes('program folder') ||
    lower.includes('soft copy') ||
    lower.includes('assignment')
  ) {
    return 'SUBMISSION';
  }

  if (
    lower.includes('workshop') ||
    lower.includes('seminar') ||
    lower.includes('placement') ||
    lower.includes('clinic') ||
    lower.includes('symposium') ||
    lower.includes('guest lecture') ||
    lower.includes('event')
  ) {
    return 'EVENT';
  }

  return 'CLASS';
}

/**
 * Helper to build an appealing title from sentence snippet.
 */
function generateTitle(sentence: string, category: TaskCategory, audience: AudienceType): string {
  const lower = sentence.toLowerCase();

  if (lower.includes('report') && lower.includes('ppt')) {
    return 'Report, PPT & Program Folder Check';
  }
  if (lower.includes('come to class') || lower.includes('regular class') || (lower.includes('class') && audience === 'ALL')) {
    return 'Regular Class Attendance';
  }
  if (lower.includes('viva')) {
    return 'Lab Viva & Practical Evaluation';
  }
  if (lower.includes('quiz')) {
    return 'Course Subject Assessment Quiz';
  }
  if (lower.includes('placement') || lower.includes('resume')) {
    return 'Career & Placement Prep Session';
  }
  if (lower.includes('submission') || lower.includes('submit')) {
    return 'Coursework Assignment Submission';
  }

  // Fallback title based on category
  switch (category) {
    case 'CLASS':
      return 'Class Lecture & Academic Session';
    case 'SUBMISSION':
      return 'Project & Report Submission';
    case 'EXAM':
      return 'Scheduled Examination Assessment';
    case 'EVENT':
      return 'Departmental Seminar & Event';
  }
}

/**
 * Main client-side parsing function.
 * Modular and easily swappable with backend LLM / Gemini API.
 */
export function parseNoticeText(
  rawText: string,
  referenceDate: Date = new Date()
): TaskItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  const { timeStr } = extractTime(trimmed);
  const { dateStr } = extractDate(trimmed, referenceDate);
  const audience = extractAudience(trimmed);

  // Check if text has both a general clause ("All should come...") and a range-specific clause
  const hasAllMention = /\b(all|everyone|all students|all batches)\b/i.test(trimmed);
  const hasRangeMention =
    typeof audience.rollStart === 'number' && typeof audience.rollEnd === 'number';

  // SCENARIO SPLIT: When both general and range-specific instructions exist
  if (hasAllMention && hasRangeMention) {
    // 1. Task A: General attendance/class for ALL
    const taskA: TaskItem = {
      id: `task-parsed-${Date.now()}-a`,
      title: 'Regular Class Attendance',
      description: 'All students must report to class for the scheduled morning lecture.',
      rawNotice: trimmed,
      targetDate: dateStr,
      time: timeStr,
      audienceType: 'ALL',
      category: 'CLASS',
    };

    // 2. Task B: Range-specific project/report check
    let taskBDesc = 'Come prepared with soft copy of report, PPT, and program folder for inspection.';
    // Extract specific range sentence if possible
    const rangeSentenceMatch = trimmed.match(
      /(?:group[^\.]*?(?:report|ppt|folder)[^\.]*?(?:roll[^\.]*)?)/i
    );
    if (rangeSentenceMatch) {
      taskBDesc = rangeSentenceMatch[0].trim();
    }

    const taskB: TaskItem = {
      id: `task-parsed-${Date.now()}-b`,
      title: 'Report, PPT & Program Folder Check',
      description: taskBDesc,
      rawNotice: trimmed,
      targetDate: dateStr,
      time: timeStr,
      audienceType: 'RANGE',
      rollStart: audience.rollStart,
      rollEnd: audience.rollEnd,
      groups: audience.groups ?? [4, 5],
      category: 'SUBMISSION',
    };

    return [taskA, taskB];
  }

  // SINGLE TASK PARSE: Either purely targeted OR purely general
  const isTargeted = hasRangeMention;
  const category = inferCategory(trimmed);
  const title = generateTitle(trimmed, category, isTargeted ? 'RANGE' : 'ALL');

  const singleTask: TaskItem = {
    id: `task-parsed-${Date.now()}`,
    title,
    description: trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed,
    rawNotice: trimmed,
    targetDate: dateStr,
    time: timeStr,
    audienceType: isTargeted ? 'RANGE' : 'ALL',
    rollStart: audience.rollStart,
    rollEnd: audience.rollEnd,
    groups: audience.groups,
    category,
  };

  return [singleTask];
}
