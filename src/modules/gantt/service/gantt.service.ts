import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "../../../common/helpers/response/http-exception";
import {
  GanttBoard,
  GanttTask,
  GanttSection,
  GanttDateRange,
  UpdateGanttTaskPayload,
} from "../interfaces/gantt.interface";
import { GanttRepository } from "../repository/gantt.repository";

export class GanttService {
  private repo: GanttRepository;

  constructor() {
    this.repo = new GanttRepository();
  }

  // ─── GET /api/gantt/projects/:projectId ────────────────────────────────────
  /**
   * Returns the full Gantt board for a project:
   *   - project metadata (with start/end dates)
   *   - sections with tasks grouped inside
   *   - flat all_tasks array for easy timeline rendering
   *   - computed date_range (min start_date, max due_date)
   *   - assignees embedded on every task
   *   - computed fields: duration_days, is_overdue, has_dates
   */
  async getBoard(projectId: number, userId: number): Promise<GanttBoard> {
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

    // 3. Fetch sections, tasks, assignees in parallel
    const [sectionRaw, tasks, assigneeRows] = await Promise.all([
      this.repo.getSectionsByProject(projectId),
      this.repo.getTasksByProject(projectId),
      this.repo.getAssigneesByProject(projectId),
    ]);

    // 4. Build task_id → assignees map
    const assigneeMap = new Map<number, GanttTask["assignees"]>();
    for (const a of assigneeRows) {
      const { task_id, ...rest } = a as any;
      if (!assigneeMap.has(task_id)) assigneeMap.set(task_id, []);
      assigneeMap.get(task_id)!.push(rest);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 5. Enrich tasks with assignees + computed fields
    const enrichedTasks: GanttTask[] = tasks.map((t) => {
      const hasDates = !!(t.start_date && t.due_date);
      let durationDays: number | undefined;
      let isOverdue: boolean = false;

      if (hasDates) {
        const start = new Date(t.start_date!);
        const end = new Date(t.due_date!);
        durationDays = Math.max(
          1,
          Math.ceil((end.getTime() - start.getTime()) / 86_400_000) + 1
        );
        isOverdue =
          end < today &&
          !t.completed_at &&
          t.progress_pct < 100;
      } else if (t.due_date) {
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

    // 6. Group tasks into sections
    const sectionMap = new Map<number, GanttSection>();
    for (const s of sectionRaw) {
      sectionMap.set(s.id, { ...s, tasks: [] });
    }

    const unsectionedTasks: GanttTask[] = [];
    for (const task of enrichedTasks) {
      if (task.section_id !== null && sectionMap.has(task.section_id)) {
        sectionMap.get(task.section_id)!.tasks.push(task);
      } else {
        unsectionedTasks.push(task);
      }
    }

    // 7. Compute overall date range
    const dateRange = this._computeDateRange(enrichedTasks, project);

    return {
      project,
      sections: Array.from(sectionMap.values()),
      unsectioned_tasks: unsectionedTasks,
      all_tasks: enrichedTasks,
      date_range: dateRange,
    };
  }

  // ─── PATCH /api/gantt/tasks/:taskId ───────────────────────────────────────
  /**
   * Updates task fields from the Gantt (drag bar, resize, progress click).
   * Validates ownership and broadcasts real-time update.
   */
  async updateTask(
    taskId: number,
    userId: number,
    data: UpdateGanttTaskPayload
  ): Promise<GanttTask> {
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
    tasks: GanttTask[],
    project: { start_date: string | null; end_date: string | null }
  ): GanttDateRange {
    let minDate: string | null = project.start_date ?? null;
    let maxDate: string | null = project.end_date ?? null;

    for (const t of tasks) {
      if (t.start_date) {
        if (!minDate || t.start_date < minDate) minDate = t.start_date;
      }
      if (t.due_date) {
        if (!maxDate || t.due_date > maxDate) maxDate = t.due_date;
      }
    }

    // Default: today ± 30 days when no dates are set at all
    if (!minDate && !maxDate) {
      const now = new Date();
      const pad = (n: number) => n.toString().padStart(2, "0");
      const fmt = (d: Date) =>
        `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const from = new Date(now);
      from.setDate(from.getDate() - 7);
      const to = new Date(now);
      to.setDate(to.getDate() + 30);
      minDate = fmt(from);
      maxDate = fmt(to);
    }

    return { min_date: minDate, max_date: maxDate };
  }
}
