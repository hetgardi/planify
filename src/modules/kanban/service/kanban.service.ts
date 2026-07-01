import {
  ForbiddenException,
  NotFoundException,
  BadRequestException,
} from "../../../common/helpers/response/http-exception";
import {
  KanbanBoard,
  KanbanColumn,
  KanbanTask,
  MoveTaskPayload,
  UpdateTaskKanbanPayload,
  ReorderSectionsPayload,
} from "../interfaces/kanban.interface";
import { KanbanRepository } from "../repository/kanban.repository";

export class KanbanService {
  private repo: KanbanRepository;

  constructor() {
    this.repo = new KanbanRepository();
  }

  // ─── GET /kanban/projects/:projectId ──────────────────────────────────────
  /**
   * Returns the full Kanban board for a project:
   *   - project metadata
   *   - sections (columns) ordered by display_order
   *   - tasks nested inside each column
   *   - tasks without a section in unsectioned_tasks
   *   - assignees embedded on every task
   */
  async getBoard(projectId: number, userId: number): Promise<KanbanBoard> {
    // 1. Verify the project exists
    const project = await this.repo.getProjectInfo(projectId);
    if (!project) {
      throw new NotFoundException("Project not found");
    }

    // 2. Verify user is a member of the project
    const isMember = await this.repo.isUserInProject(userId, projectId);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    // 3. Fetch sections and tasks in parallel
    const [columns, tasks, assigneeRows] = await Promise.all([
      this.repo.getSectionsByProject(projectId),
      this.repo.getTasksByProject(projectId),
      this.repo.getAssigneesByProject(projectId),
    ]);

    // 4. Build a task_id → assignees lookup map
    const assigneeMap = new Map<number, KanbanTask["assignees"]>();
    for (const a of assigneeRows) {
      const { task_id, ...rest } = a as any;
      if (!assigneeMap.has(task_id)) assigneeMap.set(task_id, []);
      assigneeMap.get(task_id)!.push(rest);
    }

    // 5. Attach assignees to tasks
    const enrichedTasks: KanbanTask[] = tasks.map((t) => ({
      ...t,
      assignees: assigneeMap.get(t.id) ?? [], 
    }));

    // 6. Build section_id → column lookup
    const columnMap = new Map<number, KanbanColumn>();
    for (const col of columns) {
      columnMap.set(col.id, { ...col, tasks: [] });
    }

    // 7. Distribute tasks into their columns
    const unsectionedTasks: KanbanTask[] = [];
    for (const task of enrichedTasks) {
      if (task.section_id !== null && columnMap.has(task.section_id)) {
        columnMap.get(task.section_id)!.tasks.push(task);
      } else {
        unsectionedTasks.push(task);
      }
    }

    // 8. Build final board
    const board: KanbanBoard = {
      project_id: project.id,
      workspace_id: project.workspace_id,
      project_name: project.name,
      columns: Array.from(columnMap.values()),
      unsectioned_tasks: unsectionedTasks,
    };

    return board;
  }

  // ─── PATCH /kanban/tasks/:taskId/move ─────────────────────────────────────
  /**
   * Moves a task to a different section / updates status.
   * Validates the task belongs to a project the user can access.
   */
  async moveTask(
    taskId: number,
    userId: number,
    payload: MoveTaskPayload
  ): Promise<KanbanTask> {
    const task = await this.repo.getTaskById(taskId);
    if (!task) throw new NotFoundException("Task not found");

    const isMember = await this.repo.isUserInProject(userId, task.project_id);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    const updated = await this.repo.moveTask({ ...payload, task_id: taskId });
    if (!updated) throw new NotFoundException("Task not found after update");
    return updated;
  }

  // ─── PATCH /kanban/tasks/:taskId ──────────────────────────────────────────
  /**
   * Updates task fields inline from the Kanban card (title, status, priority, etc.)
   */
  async updateTask(
    taskId: number,
    userId: number,
    data: UpdateTaskKanbanPayload
  ): Promise<KanbanTask> {
    const task = await this.repo.getTaskById(taskId);
    if (!task) throw new NotFoundException("Task not found");

    const isMember = await this.repo.isUserInProject(userId, task.project_id);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("No fields provided for update");
    }

    const updated = await this.repo.updateTask(taskId, data);
    if (!updated) throw new NotFoundException("Task not found after update");
    return updated;
  }

  // ─── PATCH /kanban/projects/:projectId/sections/reorder ──────────────────
  /**
   * Bulk-reorders sections (column drag-and-drop).
   */
  async reorderSections(
    projectId: number,
    userId: number,
    payload: ReorderSectionsPayload
  ): Promise<{ message: string }> {
    const project = await this.repo.getProjectInfo(projectId);
    if (!project) throw new NotFoundException("Project not found");

    const isMember = await this.repo.isUserInProject(userId, projectId);
    if (!isMember) {
      throw new ForbiddenException("You do not have access to this project");
    }

    if (!payload.sections || payload.sections.length === 0) {
      throw new BadRequestException("sections array is required");
    }

    await this.repo.reorderSections(payload.sections);
    return { message: "Sections reordered successfully" };
  }
}
