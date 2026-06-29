import { RowDataPacket } from "mysql2";

// ─── Core Gantt Types ─────────────────────────────────────────────────────────

export interface GanttTask {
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
  assignees?: GanttAssignee[];
  // Computed on the JS side for display
  duration_days?: number;
  is_overdue?: boolean;
  has_dates?: boolean;
}

export interface GanttAssignee {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
}

export interface GanttSection {
  id: number;
  name: string;
  display_order: number;
  color: string;
  tasks: GanttTask[];
}

export interface GanttProject {
  id: number;
  name: string;
  workspace_id: number;
  start_date: string | null;
  end_date: string | null;
  status_name: string | null;
}

export interface GanttBoard {
  project: GanttProject;
  sections: GanttSection[];
  unsectioned_tasks: GanttTask[];
  all_tasks: GanttTask[];           // flat list for timeline rendering
  date_range: GanttDateRange;
}

export interface GanttDateRange {
  min_date: string | null;          // earliest start_date across all tasks
  max_date: string | null;          // latest due_date across all tasks
}

// ─── Update payload ───────────────────────────────────────────────────────────

export interface UpdateGanttTaskPayload {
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

export type GanttTaskRow = RowDataPacket & GanttTask & { section_name: string | null };
export type GanttAssigneeRow = RowDataPacket & GanttAssignee & { task_id: number };
