import {
  addDays,
  addWeeks,
  format,
  startOfDay,
  startOfWeek,
  endOfWeek,
  isBefore,
  isAfter,
} from 'date-fns';
import type { TaskItem } from '../types/task';

/**
 * Generates 8 realistic mock college tasks with dynamic dates relative to a reference date.
 * Designed to cover Today, Tomorrow, Next 2 Days, This Week, and Next Week.
 */
export function generateMockTasks(baseDate: Date = new Date()): TaskItem[] {
  const today = startOfDay(baseDate);
  const tomorrow = addDays(today, 1);
  const next2Days = addDays(today, 2);

  // Calculate dates within the current week (Monday - Sunday)
  const currentWeekStart = startOfWeek(today, { weekStartsOn: 1 });
  const currentWeekEnd = endOfWeek(today, { weekStartsOn: 1 });

  // Pick a dynamic date for "This Week":
  // We want a date that is strictly within [currentWeekStart, currentWeekEnd]
  // Ideally upcoming (>= today), but if today is Sunday, we use today or end of week.
  let thisWeekDate1 = addDays(currentWeekStart, 4); // Friday
  if (isBefore(thisWeekDate1, today)) {
    thisWeekDate1 = isAfter(addDays(today, 1), currentWeekEnd)
      ? currentWeekEnd
      : addDays(today, 1);
  }

  let thisWeekDate2 = addDays(currentWeekStart, 5); // Saturday
  if (isBefore(thisWeekDate2, today)) {
    thisWeekDate2 = currentWeekEnd;
  }

  // Next week dates (Monday - Sunday of next week)
  const nextWeekStart = startOfWeek(addWeeks(today, 1), { weekStartsOn: 1 });
  const nextWeekTuesday = addDays(nextWeekStart, 1);
  const nextWeekThursday = addDays(nextWeekStart, 3);

  const rawNoticeTomorrow =
    'Tomorrow 9.30 am. All should come to class. Group 5 and 4 come prepared with soft copy of report and ppt. Also I will check program folder. (from roll number 25 - 39)';

  return [
    // 1. TODAY: Submission for all students
    {
      id: 'task-today-1',
      title: 'Machine Learning Lab 4 Submission',
      description:
        'Submit completed Jupyter notebook with regression analysis and model evaluation metrics on the LMS portal.',
      rawNotice:
        'Notice to all 3rd Year CSE: Machine Learning Lab 4 notebook submission portal closes today at 5:00 PM sharp. Late submissions will attract a 20% penalty.',
      targetDate: format(today, 'yyyy-MM-dd'),
      time: '05:00 PM',
      audienceType: 'ALL',
      category: 'SUBMISSION',
    },

    // 2. TOMORROW (Task A - Mandatory scenario): Class Attendance for ALL
    {
      id: 'task-tomorrow-a',
      title: 'Regular Class Attendance',
      description:
        'All students must report to the classroom for the scheduled morning lecture.',
      rawNotice: rawNoticeTomorrow,
      targetDate: format(tomorrow, 'yyyy-MM-dd'),
      time: '09:30 AM',
      audienceType: 'ALL',
      category: 'CLASS',
    },

    // 3. TOMORROW (Task B - Mandatory scenario): Report, PPT & Program Folder Check (Rolls 25-39, Groups 4 & 5)
    {
      id: 'task-tomorrow-b',
      title: 'Report, PPT & Program Folder Check',
      description:
        'Groups 4 and 5 (Roll #25 - #39) must come prepared with soft copies of their project report, presentation slides, and the completed program folder for faculty verification.',
      rawNotice: rawNoticeTomorrow,
      targetDate: format(tomorrow, 'yyyy-MM-dd'),
      time: '09:30 AM',
      audienceType: 'RANGE',
      rollStart: 25,
      rollEnd: 39,
      groups: [4, 5],
      category: 'SUBMISSION',
    },

    // 4. NEXT 2 DAYS: Surprise / Revision Quiz for ALL
    {
      id: 'task-next2days-1',
      title: 'Database Systems Quiz 2',
      description:
        'Objective assessment covering Relational Algebra, SQL nested queries, and Normalization up to BCNF in Hall B.',
      rawNotice:
        'DBMS departmental announcement: Quiz 2 will be conducted in 2 days at 11:15 AM in Lecture Hall B. Bring scientific calculators and college ID cards.',
      targetDate: format(next2Days, 'yyyy-MM-dd'),
      time: '11:15 AM',
      audienceType: 'ALL',
      category: 'EXAM',
    },

    // 5. THIS WEEK: Seminar / Event (Rolls 10-30 - covers both #17 and #28)
    {
      id: 'task-thisweek-1',
      title: 'Industry Career Mentorship & Resume Clinic',
      description:
        'Hands-on interactive resume review, portfolio critique, and tech interview guidance by visiting tech alumni.',
      rawNotice:
        'Training & Placement Cell: Career Mentorship session this week at 02:00 PM in Audi-2 for registered candidates (Roll numbers 10 to 30).',
      targetDate: format(thisWeekDate1, 'yyyy-MM-dd'),
      time: '02:00 PM',
      audienceType: 'RANGE',
      rollStart: 10,
      rollEnd: 30,
      category: 'EVENT',
    },

    // 6. THIS WEEK: Viva evaluation (Rolls 1-20 - covers #17, excludes #28)
    {
      id: 'task-thisweek-2',
      title: 'Operating Systems Kernel & Memory Viva',
      description:
        'Individual viva on Page Replacement algorithms, Virtual Memory paging, and POSIX threads for Batch A.',
      rawNotice:
        'OS Laboratory: Batch A viva (Roll #1 to #20) scheduled this week at 10:00 AM in Systems Lab 1. Groups 1 and 2 present first.',
      targetDate: format(thisWeekDate2, 'yyyy-MM-dd'),
      time: '10:00 AM',
      audienceType: 'RANGE',
      rollStart: 1,
      rollEnd: 20,
      groups: [1, 2],
      category: 'CLASS',
    },

    // 7. NEXT WEEK: Theory Exam for ALL
    {
      id: 'task-nextweek-1',
      title: 'Mid-Term Exam: Computer Networks',
      description:
        'Mid-semester written exam covering OSI & TCP/IP models, Data Link framing, Sliding Window, and MAC protocols.',
      rawNotice:
        'Examination Branch Circular: Computer Networks mid-term exam is scheduled for next Tuesday at 10:00 AM. Seating arrangement will be posted on notice board.',
      targetDate: format(nextWeekTuesday, 'yyyy-MM-dd'),
      time: '10:00 AM',
      audienceType: 'ALL',
      category: 'EXAM',
    },

    // 8. NEXT WEEK: Capstone review (Rolls 21-50 - covers #28, excludes #17)
    {
      id: 'task-nextweek-2',
      title: 'Capstone Project Phase 1 Architecture Review',
      description:
        'Submit System Architecture diagrams, Database Schema ERD, and API contracts. Panel review for groups 3, 4, and 5.',
      rawNotice:
        'Final Year Project Committee: Next Thursday at 03:30 PM in Seminar Hall 1, Phase 1 architecture review for Roll numbers 21 to 50.',
      targetDate: format(nextWeekThursday, 'yyyy-MM-dd'),
      time: '03:30 PM',
      audienceType: 'RANGE',
      rollStart: 21,
      rollEnd: 50,
      groups: [3, 4, 5],
      category: 'SUBMISSION',
    },
  ];
}

export const mockTasks: TaskItem[] = generateMockTasks();
