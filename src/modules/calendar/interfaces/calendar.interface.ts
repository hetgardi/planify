import { RowDataPacket } from "mysql2";

// ─── Core Calendar Types ──────────────────────────────────────────────────────

export interface CalendarTask {
  id: number;
  workspace_id: number;
  project_id: number;
  user_id: number;
  section_id: number | null;
  parent_task_id: number | null;
  title: string;
  description_md: string | null;
  task_type_id: number;
  task_type_name: string;
  priority_id: number;
  priority_name: string;
  status_id: number;
  status_name: string;
  story_points: number | null;
  start_date: string | null;   // dateStrings: true → always string from mysql2
  due_date: string | null;
  completed_at: string | null;
  estimated_hours: number | null;
  logged_hours: number;
  progress_pct: number;
  is_archived: number;
  created_at: string;
  updated_at: string;
  // Enriched fields
  section_name: string | null;
  assignees?: CalendarAssignee[];
  // Computed on the JS side for display
  duration_days?: number;
  is_overdue?: boolean;
  has_dates?: boolean;
}

export interface CalendarAssignee {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
}

export interface CalendarProject {
  id: number;
  name: string;
  workspace_id: number;
  start_date: string | null;
  end_date: string | null;
  status_name: string | null;
}

export interface CalendarBoard {
  project: CalendarProject;
  scheduled_tasks: CalendarTask[];     // has start_date and/or due_date set
  unscheduled_tasks: CalendarTask[];   // neither date set — shown in sidebar tray
  date_range: CalendarDateRange;
}

export interface CalendarDateRange {
  min_date: string | null;          // earliest start/due across all scheduled tasks
  max_date: string | null;          // latest start/due across all scheduled tasks
}

// ─── Update payload ───────────────────────────────────────────────────────────

export interface UpdateCalendarTaskPayload {
  start_date?: string | null;
  due_date?: string | null;
  progress_pct?: number;
  status_id?: number;
  priority_id?: number;
  title?: string;
  estimated_hours?: number | null;
  section_id?: number | null;
}

// ─── DB Row types ─────────────────────────────────────────────────────────────

export type CalendarTaskRow = RowDataPacket & CalendarTask & { section_name: string | null };
export type CalendarAssigneeRow = RowDataPacket & CalendarAssignee & { task_id: number };
