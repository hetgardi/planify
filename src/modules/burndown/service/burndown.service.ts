import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "../../../common/helpers/response/http-exception";
import {
  BurnBoard,
  BurnChartPoint,
  BurnMetric,
  BurnProject,
  BurnStats,
  BurnTask,
} from "../interfaces/burndown.interface";
import { BurndownRepository } from "../repository/burndown.repository";

const DAY_MS = 86_400_000;

export class BurndownService {
  private repo: BurndownRepository;

  constructor() {
    this.repo = new BurndownRepository();
  }

  // ─── GET /api/burndown/projects/:projectId ────────────────────────────────
  /**
   * Returns burndown + burnup chart data for a project.
   *
   * metric:
   *   - "story_points" (default) — sums task.story_points
   *   - "task_count"             — counts tasks (1 unit each)
   *   - "hours"                  — sums task.estimated_hours
   *
   * The date range runs from the earliest of (project.start_date, earliest
   * task.created_at) through the latest of (project.end_date, today, latest
   * due_date) — so the chart always shows the full project lifetime plus
   * a small lookahead when there's no explicit end date.
   */
  async getBoard(
    projectId: number,
    userId: number,
    metric: BurnMetric = "story_points"
  ): Promise<BurnBoard> {
    const project = await this.repo.getProjectInfo(projectId);
    if (!project) throw new NotFoundException("Project not found");

    const isMember = await this.repo.isUserInProject(userId, projectId);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    const tasks = await this.repo.getTasksByProject(projectId);

    if (tasks.length === 0) {
      return this._emptyBoard(project, metric);
    }

    const { start, end } = this._resolveDateRange(project, tasks);
    const unitOf = this._unitFn(metric);

    const chartPoints = this._buildChartPoints(tasks, start, end, unitOf);
    const stats = this._computeStats(tasks, chartPoints, start, end, unitOf);

    return {
      metric,
      project,
      date_range: { start: this._fmt(start), end: this._fmt(end) },
      chart_points: chartPoints,
      stats,
      tasks,
    };
  }

  // ─── Private: pick the "unit value" function per metric ───────────────────
  private _unitFn(metric: BurnMetric): (t: BurnTask) => number {
    switch (metric) {
      case "task_count":
        return () => 1;
      case "hours":
        return (t) => t.estimated_hours ?? 0;
      case "story_points":
      default:
        return (t) => t.story_points ?? 0;
    }
  }

  // ─── Private: resolve the chart's overall date window ─────────────────────
  private _resolveDateRange(
    project: BurnProject,
    tasks: BurnTask[]
  ): { start: Date; end: Date } {
    const today = this._today();

    let start = project.start_date ? this._parse(project.start_date) : null;
    let end = project.end_date ? this._parse(project.end_date) : null;

    for (const t of tasks) {
      const created = this._parse(t.created_at);
      if (!start || created < start) start = created;
    }

    if (!start) start = today;
    if (!end || end < today) {
      // No explicit end date, or it's already past — extend to today + 7 day lookahead
      const candidate = new Date(today);
      candidate.setDate(candidate.getDate() + 7);
      end = !end || end < today ? candidate : end;
    }

    // Guard: start must be <= end
    if (start > end) end = new Date(start.getTime() + DAY_MS * 7);

    return { start, end };
  }

  // ─── Private: build one BurnChartPoint per calendar day ────────────────────
  private _buildChartPoints(
    tasks: BurnTask[],
    start: Date,
    end: Date,
    unitOf: (t: BurnTask) => number
  ): BurnChartPoint[] {
    const today = this._today();
    const totalDays = Math.max(1, this._diffDays(start, end));

    // Total scope = sum of unit value across ALL tasks (scope as of "end", i.e. everything ever added)
    const finalScope = tasks.reduce((sum, t) => sum + unitOf(t), 0);

    const points: BurnChartPoint[] = [];
    let cursor = new Date(start);
    let dayIndex = 0;

    while (cursor <= end) {
      const dateStr = this._fmt(cursor);
      const isFuture = cursor > today;

      // Scope added as of this day (cumulative): tasks whose created_at <= cursor
      let scopeToDate = 0;
      let completedToDate = 0;
      let tasksAddedOnDay = 0;
      let tasksCompletedOnDay = 0;

      for (const t of tasks) {
        const created = this._parse(t.created_at);
        if (created <= cursor) {
          scopeToDate += unitOf(t);
          if (this._isSameDay(created, cursor)) tasksAddedOnDay++;
        }

        const completedDate = this._completionDate(t);
        if (completedDate && completedDate <= cursor) {
          completedToDate += unitOf(t);
          if (this._isSameDay(completedDate, cursor)) tasksCompletedOnDay++;
        }
      }

      points.push({
        date: dateStr,
        ideal_completed: this._round((finalScope / totalDays) * (dayIndex + 1), finalScope),
        ideal_remaining: this._round(
          finalScope - (finalScope / totalDays) * (dayIndex + 1),
          finalScope,
          true
        ),
        actual_remaining: isFuture ? 0 : Math.max(0, scopeToDate - completedToDate),
        actual_completed: isFuture ? 0 : completedToDate,
        total_scope: scopeToDate,
        tasks_completed_on_day: tasksCompletedOnDay,
        tasks_added_on_day: tasksAddedOnDay,
        is_future: isFuture,
      });

      cursor = new Date(cursor.getTime() + DAY_MS);
      dayIndex++;
    }

    return points;
  }

  private _round(value: number, max: number, clampToZero = false): number {
    const v = clampToZero ? Math.max(0, value) : Math.min(value, max);
    return Math.round(v * 100) / 100;
  }

  // ─── Private: compute summary stats ────────────────────────────────────────
  private _computeStats(
    tasks: BurnTask[],
    points: BurnChartPoint[],
    start: Date,
    end: Date,
    unitOf: (t: BurnTask) => number
  ): BurnStats {
    const today = this._today();
    const totalScope = tasks.reduce((sum, t) => sum + unitOf(t), 0);
    const completed = tasks
      .filter((t) => this._isComplete(t))
      .reduce((sum, t) => sum + unitOf(t), 0);
    const remaining = Math.max(0, totalScope - completed);
    const completionPct =
      totalScope > 0 ? Math.round((completed / totalScope) * 1000) / 10 : 0;

    const daysTotal = Math.max(1, this._diffDays(start, end));
    const daysElapsed = Math.max(
      0,
      Math.min(daysTotal, this._diffDays(start, today))
    );
    const daysRemaining = Math.max(0, daysTotal - daysElapsed);

    // Velocity: completed units / elapsed days (avoid div by zero)
    const velocityPerDay = daysElapsed > 0 ? completed / daysElapsed : 0;

    // Linear projection: when will `remaining` hit zero at current velocity?
    let projectedCompletionDate: string | null = null;
    if (velocityPerDay > 0 && remaining > 0) {
      const daysNeeded = Math.ceil(remaining / velocityPerDay);
      const projected = new Date(today.getTime() + daysNeeded * DAY_MS);
      projectedCompletionDate = this._fmt(projected);
    } else if (remaining === 0) {
      // Already done — last completion date among tasks
      const lastCompletion = tasks
        .map((t) => this._completionDate(t))
        .filter((d): d is Date => !!d)
        .sort((a, b) => b.getTime() - a.getTime())[0];
      projectedCompletionDate = lastCompletion ? this._fmt(lastCompletion) : this._fmt(today);
    }

    // On track? Compare actual remaining (today) vs ideal remaining (today)
    let isOnTrack: boolean | null = null;
    const todayPoint = points.find((p) => !p.is_future) 
      ? [...points].reverse().find((p) => !p.is_future)
      : null;
    if (todayPoint && daysElapsed > 0) {
      // On track if actual remaining is at or below ideal remaining (with 10% grace)
      isOnTrack = todayPoint.actual_remaining <= todayPoint.ideal_remaining * 1.1;
    }

    // Scope creep: units added after day 0 (i.e. created_at > start date)
    const scopeAddedAfterStart = tasks
      .filter((t) => this._parse(t.created_at) > start)
      .reduce((sum, t) => sum + unitOf(t), 0);

    return {
      total_scope: this._round(totalScope, totalScope),
      completed: this._round(completed, totalScope),
      remaining: this._round(remaining, totalScope),
      completion_pct: completionPct,
      velocity_per_day: Math.round(velocityPerDay * 100) / 100,
      projected_completion_date: projectedCompletionDate,
      days_elapsed: daysElapsed,
      days_total: daysTotal,
      days_remaining: daysRemaining,
      is_on_track: isOnTrack,
      scope_added_after_start: this._round(scopeAddedAfterStart, totalScope),
    };
  }

  // ─── Private: a task counts as "complete" if its status is terminal ────────
  private _isComplete(t: BurnTask): boolean {
    return !!t.is_terminal || !!t.completed_at || t.progress_pct >= 100;
  }

  // ─── Private: best-guess completion date for a task ────────────────────────
  private _completionDate(t: BurnTask): Date | null {
    if (!this._isComplete(t)) return null;
    if (t.completed_at) return this._parse(t.completed_at);
    // Fallback: terminal status but no completed_at timestamp recorded
    return this._parse((t as any).updated_at ?? t.created_at);
  }

  // ─── Private: empty-state board when project has zero tasks ───────────────
  private _emptyBoard(project: BurnProject, metric: BurnMetric): BurnBoard {
    const today = this._today();
    const start = project.start_date ? this._parse(project.start_date) : today;
    const end = project.end_date ? this._parse(project.end_date) : new Date(today.getTime() + DAY_MS * 7);

    return {
      metric,
      project,
      date_range: { start: this._fmt(start), end: this._fmt(end) },
      chart_points: [],
      stats: {
        total_scope: 0,
        completed: 0,
        remaining: 0,
        completion_pct: 0,
        velocity_per_day: 0,
        projected_completion_date: null,
        days_elapsed: 0,
        days_total: Math.max(1, this._diffDays(start, end)),
        days_remaining: Math.max(1, this._diffDays(start, end)),
        is_on_track: null,
        scope_added_after_start: 0,
      },
      tasks: [],
    };
  }

  // ─── Date helpers ───────────────────────────────────────────────────────────
  private _today(): Date {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  private _parse(s: string): Date {
    const d = new Date(s);
    d.setHours(0, 0, 0, 0);
    return d;
  }
  private _fmt(d: Date): string {
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }
  private _diffDays(a: Date, b: Date): number {
    return Math.round((b.getTime() - a.getTime()) / DAY_MS);
  }
  private _isSameDay(a: Date, b: Date): boolean {
    return a.getTime() === b.getTime();
  }
}
