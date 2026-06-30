import { RowDataPacket } from "mysql2";

// ─── Project info ─────────────────────────────────────────────────────────────

export interface BurnProject {
  id: number;
  name: string;
  workspace_id: number;
  start_date: string | null;
  end_date: string | null;
  status_name: string | null;
}

// ─── Metric the chart is plotted against ─────────────────────────────────────

export type BurnMetric = "story_points" | "task_count" | "hours";

// ─── A single task snapshot (raw from DB) ────────────────────────────────────

export interface BurnTask {
  id: number;
  title: string;
  story_points: number | null;
  estimated_hours: number | null;
  logged_hours: number;
  progress_pct: number;
  status_id: number;
  status_name: string;
  is_terminal: number;          // 1 = done/closed status (task counts as "complete")
  completed_at: string | null;  // datetime when moved to a terminal status
  created_at: string;           // when task entered the project (= scope added)
  due_date: string | null;
  start_date: string | null;
  section_name: string | null;
  priority_name: string;
}

// ─── A single day's data point on the chart ──────────────────────────────────

export interface BurnChartPoint {
  date: string;                 // YYYY-MM-DD
  ideal_remaining: number;      // ideal burndown line (linear from total scope to 0)
  ideal_completed: number;      // ideal burnup line (linear from 0 to total scope)
  actual_remaining: number;     // burndown: total scope on that day minus completed-to-date
  actual_completed: number;     // burnup: cumulative completed work as of that day
  total_scope: number;          // total scope as of that day (changes when tasks are added)
  tasks_completed_on_day: number;
  tasks_added_on_day: number;
  is_future: boolean;           // true for days after "today" (no actual data yet)
}

// ─── Summary stats card ───────────────────────────────────────────────────────

export interface BurnStats {
  total_scope: number;
  completed: number;
  remaining: number;
  completion_pct: number;
  velocity_per_day: number;          // avg units completed per day, trailing window
  projected_completion_date: string | null;
  days_elapsed: number;
  days_total: number;
  days_remaining: number;
  is_on_track: boolean | null;       // null when not enough data to tell
  scope_added_after_start: number;   // units added to scope after day 0 (scope creep)
}

// ─── Full API response ────────────────────────────────────────────────────────

export interface BurnBoard {
  metric: BurnMetric;
  project: BurnProject;
  date_range: { start: string; end: string };
  chart_points: BurnChartPoint[];
  stats: BurnStats;
  tasks: BurnTask[];                 // raw tasks, for the breakdown table
}

// ─── DB row type ──────────────────────────────────────────────────────────────

export type BurnTaskRow = RowDataPacket & BurnTask;
