import { RowDataPacket } from "mysql2";

// ─── Kanban Board Types ────────────────────────────────────────────────────────

export interface KanbanTask {
  id: number;
  workspace_id: number;
  project_id: number;
  user_id: number;
  section_id: number | null;
  sprint_id: number | null;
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
  subtask_level: number;
  start_date: Date | null;
  due_date: Date | null;
  completed_at: Date | null;
  estimated_hours: number | null;
  logged_hours: number;
  progress_pct: number;
  is_archived: number;
  created_at: Date;
  updated_at: Date;
  assignees?: KanbanAssignee[];
}

export interface KanbanAssignee {
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  profile_picture: string | null;
}

export interface KanbanColumn {
  id: number;
  project_id: number;
  workspace_id: number;
  name: string;
  display_order: number;
  color: string;
  task_count: number;
  tasks: KanbanTask[];
}

export interface KanbanBoard {
  project_id: number;
  workspace_id: number;
  project_name: string;
  columns: KanbanColumn[];
  unsectioned_tasks: KanbanTask[];
}

// ─── Update / Move payloads ────────────────────────────────────────────────────

export interface MoveTaskPayload {
  task_id: number;
  new_section_id: number | null;  // null = unsectioned
  new_status_id?: number;
  new_priority_id?: number;
}

export interface UpdateTaskKanbanPayload {
  title?: string;
  description_md?: string | null;
  section_id?: number | null;
  status_id?: number;
  priority_id?: number;
  due_date?: Date | null;
  start_date?: Date | null;
  story_points?: number | null;
  estimated_hours?: number | null;
  progress_pct?: number;
  task_type_id?: number;
}

export interface ReorderSectionsPayload {
  sections: Array<{ id: number; display_order: number }>;
}

// ─── DB Row types ─────────────────────────────────────────────────────────────

export type KanbanTaskRow = RowDataPacket & KanbanTask;
export type KanbanColumnRow = RowDataPacket & Omit<KanbanColumn, "tasks">;
export type KanbanAssigneeRow = RowDataPacket & KanbanAssignee & { task_id: number };
