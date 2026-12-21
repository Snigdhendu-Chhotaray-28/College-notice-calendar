export type AudienceType = 'ALL' | 'RANGE';

export type TaskCategory = 'CLASS' | 'SUBMISSION' | 'EXAM' | 'EVENT';

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  rawNotice: string;
  targetDate: string; // YYYY-MM-DD
  time: string;
  audienceType: AudienceType;
  rollStart?: number;
  rollEnd?: number;
  groups?: number[];
  category: TaskCategory;
}

export type TimeRangeFilter =
  | 'ALL_UPCOMING'
  | 'TOMORROW'
  | 'NEXT_2_DAYS'
  | 'THIS_WEEK'
  | 'NEXT_WEEK';

export interface TaskFilterOptions {
  rollNumber?: number | null;
  timeRange?: TimeRangeFilter;
  category?: TaskCategory | 'ALL';
  searchQuery?: string;
}
