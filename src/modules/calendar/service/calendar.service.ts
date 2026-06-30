import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "../../../common/helpers/response/http-exception";
import {
  CalendarBoard,
  CalendarTask,
  CalendarDateRange,
  UpdateCalendarTaskPayload,
} from "../interfaces/calendar.interface";
import { CalendarRepository } from "../repository/calendar.repository";

export class CalendarService {
  private repo: CalendarRepository;

  constructor() {
    this.repo = new CalendarRepository();
  }

  // ─── GET /api/calendar/projects/:projectId ─────────────────────────────────
  /**
   * Returns the full Calendar board for a project:
   *   - project metadata
   *   - scheduled_tasks (has start_date and/or due_date) — placed on the grid
   *   - unscheduled_tasks (no dates at all) — shown in the sidebar tray
   *   - computed date_range so the client knows which month to open on
   *   - assignees embedded on every task
   *   - computed fields: duration_days, is_overdue, has_dates
   */
  async getBoard(projectId: number, userId: number): Promise<CalendarBoard> {
    // 1. Verify project exists
    const project = await this.repo.getProjectInfo(projectId);
    if (!project) {
      throw new NotFoundException("Project not found");
    }

    // 2. Verify user is a member
    const isMember = await this.repo.isUserInProject(userId, projectId);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    // 3. Fetch tasks + assignees in parallel
    const [tasks, assigneeRows] = await Promise.all([
      this.repo.getTasksByProject(projectId),
      this.repo.getAssigneesByProject(projectId),
    ]);

    // 4. Build task_id → assignees map
    const assigneeMap = new Map<number, CalendarTask["assignees"]>();
    for (const a of assigneeRows) {
      const { task_id, ...rest } = a as any;
      if (!assigneeMap.has(task_id)) assigneeMap.set(task_id, []);
      assigneeMap.get(task_id)!.push(rest);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 5. Enrich tasks with assignees + computed fields
    const enrichedTasks: CalendarTask[] = tasks.map((t) => {
      const hasDates = !!(t.start_date || t.due_date);
      let durationDays: number | undefined;
      let isOverdue = false;

      if (t.start_date && t.due_date) {
        const start = new Date(t.start_date);
        const end = new Date(t.due_date);
        durationDays = Math.max(
          1,
          Math.ceil((end.getTime() - start.getTime()) / 86_400_000) + 1
        );
      }

      if (t.due_date) {
        isOverdue =
          new Date(t.due_date) < today &&
          !t.completed_at &&
          t.progress_pct < 100;
      }

      return {
        ...t,
        assignees: assigneeMap.get(t.id) ?? [],
        duration_days: durationDays,
        is_overdue: isOverdue,
        has_dates: hasDates,
      };
    });

    // 6. Split into scheduled vs unscheduled
    const scheduledTasks: CalendarTask[] = [];
    const unscheduledTasks: CalendarTask[] = [];
    for (const task of enrichedTasks) {
      if (task.has_dates) scheduledTasks.push(task);
      else unscheduledTasks.push(task);
    }

    // 7. Compute overall date range (drives which month the client opens on)
    const dateRange = this._computeDateRange(scheduledTasks, project);

    return {
      project,
      scheduled_tasks: scheduledTasks,
      unscheduled_tasks: unscheduledTasks,
      date_range: dateRange,
    };
  }

  // ─── PATCH /api/calendar/tasks/:taskId ─────────────────────────────────────
  /**
   * Updates task fields from the Calendar (drag to a new day, drop from tray,
   * resize a multi-day event, detail panel save).
   */
  async updateTask(
    taskId: number,
    userId: number,
    data: UpdateCalendarTaskPayload
  ): Promise<CalendarTask> {
    const task = await this.repo.getTaskById(taskId);
    if (!task) throw new NotFoundException("Task not found");

    const isMember = await this.repo.isUserInProject(userId, task.project_id);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No fields provided for update");
    }

    // Validate date ordering if both supplied
    if (data.start_date && data.due_date) {
      const start = new Date(data.start_date);
      const end = new Date(data.due_date);
      if (end < start) {
        throw new BadRequestException("due_date must be on or after start_date");
      }
    }

    const updated = await this.repo.updateTask(taskId, data);
    if (!updated) throw new NotFoundException("Task not found after update");
    return updated;
  }

  // ─── Private helpers ──────────────────────────────────────────────────────

  private _computeDateRange(
    tasks: CalendarTask[],
    project: { start_date: string | null; end_date: string | null }
  ): CalendarDateRange {
    let minDate: string | null = project.start_date ?? null;
    let maxDate: string | null = project.end_date ?? null;

    for (const t of tasks) {
      const candidates = [t.start_date, t.due_date].filter(Boolean) as string[];
      for (const d of candidates) {
        if (!minDate || d < minDate) minDate = d;
        if (!maxDate || d > maxDate) maxDate = d;
      }
    }

    // Default: today's month when no dates are set at all
    if (!minDate && !maxDate) {
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, "0");
      minDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-01`;
      maxDate = minDate;
    }

    return { min_date: minDate, max_date: maxDate };
  }
}
