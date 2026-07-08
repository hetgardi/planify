import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "../../../common/helpers/response/http-exception";
import {
  ListBoard,
  ListTask,
  UpdateListTaskPayload,
  CreateListTaskPayload,
  ReorderListTaskPayload,
} from "../interfaces/list.interface";
import { ListRepository } from "../repository/list.repository";

export class ListService {
  private repo: ListRepository;

  constructor() {
    this.repo = new ListRepository();
  }

  // ─── GET /api/list/projects/:projectId ─────────────────────────────────────
  /**
   * Returns the full List board for a project:
   *   - project metadata
   *   - sections (ordered groups for grouping/sorting on the client)
   *   - tasks (flat array; client groups by section, sorts, filters)
   *   - assignees embedded on every task
   *   - computed fields: is_overdue, has_dates
   */
  async getBoard(
    projectId: number,
    userId: number,
    params: {
      page: number;
      pageSize: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
      status?: string;
      priority?: string;
    },
  ): Promise<ListBoard> {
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

    // 3. Fetch sections, tasks + assignees in parallel
    const [sections, tasks, assigneeRows] = await Promise.all([
      this.repo.getSectionsByProject(projectId),
      this.repo.getTasksByProject(projectId,params),
      this.repo.getAssigneesByProject(projectId),
    ]);

    // 4. Build task_id → assignees map
    const assigneeMap = new Map<number, ListTask["assignees"]>();
    for (const a of assigneeRows) {
      const { task_id, ...rest } = a as any;
      if (!assigneeMap.has(task_id)) assigneeMap.set(task_id, []);
      assigneeMap.get(task_id)!.push(rest);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 5. Enrich tasks with assignees + computed fields
    const enrichedTasks: ListTask[] = tasks.map((t) => {
      const hasDates = !!(t.start_date || t.due_date);
      let isOverdue = false;

      if (t.due_date) {
        isOverdue =
          new Date(t.due_date) < today &&
          !t.completed_at &&
          t.progress_pct < 100;
      }

      return {
        ...t,
        assignees: assigneeMap.get(t.id) ?? [],
        is_overdue: isOverdue,
        has_dates: hasDates,
      };
    });

    return {
      project,
      sections,
      tasks: enrichedTasks,
      task_count: enrichedTasks.length,
    };
  }

  // ─── POST /api/list/projects/:projectId/tasks ──────────────────────────────
  /**
   * Creates a task from the inline "+ Add task" row at the bottom of a
   * section group (or the ungrouped area when section_id is null).
   */
  async createTask(
    projectId: number,
    userId: number,
    data: CreateListTaskPayload,
  ): Promise<ListTask> {
    const project = await this.repo.getProjectInfo(projectId);
    if (!project) throw new NotFoundException("Project not found");

    const isMember = await this.repo.isUserInProject(userId, projectId);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    if (!data.title || !data.title.trim()) {
      throw new BadRequestException("Task title is required");
    }

    const taskId = await this.repo.createTask(
      projectId,
      project.workspace_id,
      userId,
      data,
    );

    const created = await this.repo.getTaskById(taskId);
    if (!created) throw new NotFoundException("Task not found after creation");
    return created;
  }

  // ─── PATCH /api/list/tasks/:taskId ──────────────────────────────────────────
  /**
   * Updates task fields from the List view (inline cell edit — title,
   * status, priority, dates, estimate — or the detail panel save).
   */
  async updateTask(
    taskId: number,
    userId: number,
    data: UpdateListTaskPayload,
  ): Promise<ListTask> {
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
        throw new BadRequestException(
          "due_date must be on or after start_date",
        );
      }
    }

    const updated = await this.repo.updateTask(taskId, data);
    if (!updated) throw new NotFoundException("Task not found after update");
    return updated;
  }

  // ─── PATCH /api/list/tasks/:taskId/reorder ──────────────────────────────────
  /**
   * Moves a row to a new section group and/or display_order (drag handle reorder).
   * Position is informational for the client's optimistic re-sort; the only
   * persisted field is section_id, matching how Kanban/Calendar treat moves.
   */
  async reorderTask(
    taskId: number,
    userId: number,
    data: ReorderListTaskPayload,
  ): Promise<ListTask> {
    const task = await this.repo.getTaskById(taskId);
    if (!task) throw new NotFoundException("Task not found");

    const isMember = await this.repo.isUserInProject(userId, task.project_id);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    const updated = await this.repo.updateTask(taskId, {
      section_id: data.section_id,
    });
    if (!updated) throw new NotFoundException("Task not found after reorder");
    return updated;
  }

  // ─── DELETE /api/list/tasks/:taskId ─────────────────────────────────────────
  /**
   * Soft-deletes a task from the row's overflow menu.
   */
  async deleteTask(
    taskId: number,
    userId: number,
  ): Promise<{ id: number; project_id: number }> {
    const task = await this.repo.getTaskById(taskId);
    if (!task) throw new NotFoundException("Task not found");

    const isMember = await this.repo.isUserInProject(userId, task.project_id);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    await this.repo.deleteTask(taskId);
    return { id: taskId, project_id: task.project_id };
  }
}
