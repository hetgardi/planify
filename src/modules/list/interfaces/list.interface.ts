import { RowDataPacket } from "mysql2";

// ─── Core List Types ───────────────────────────────────────────────────────

export interface ListTask {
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
  assignees?: ListAssignee[];
  // Computed on the JS side for display
  is_overdue?: boolean;
  has_dates?: boolean;
}

export interface ListAssignee {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  avatar_url: string | null;
}

export interface ListProject {
  id: number;
  name: string;
  workspace_id: number;
  start_date: string | null;
  end_date: string | null;
  status_name: string | null;
}

export interface ListSection {
  id: number;
  name: string;
  display_order: number;
}

export interface ListBoard {
  project: ListProject;
  sections: ListSection[];     // ordered groups for grouping by section
  tasks: ListTask[];           // flat list, every task — client groups/sorts/filters
  task_count: number;
}

// ─── Update payload ─────────────────────────────────────────────────────────

export interface UpdateListTaskPayload {
  title?: string;
  start_date?: string | null;
  due_date?: string | null;
  progress_pct?: number;
  status_id?: number;
  priority_id?: number;
  estimated_hours?: number | null;
  section_id?: number | null;
  story_points?: number | null;
}

export interface CreateListTaskPayload {
  title: string;
  section_id?: number | null;
  status_id?: number;
  priority_id?: number;
  start_date?: string | null;
  due_date?: string | null;
  estimated_hours?: number | null;
}

export interface ReorderListTaskPayload {
  section_id: number | null;
  display_order: number;
}

// ─── DB Row types ───────────────────────────────────────────────────────────

export type ListTaskRow = RowDataPacket & ListTask & { section_name: string | null };
export type ListAssigneeRow = RowDataPacket & ListAssignee & { task_id: number };
export type ListSectionRow = RowDataPacket & ListSection;
