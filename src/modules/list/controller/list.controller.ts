import { Request, Response, NextFunction } from "express";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { ListService } from "../service/list.service";
import { SocketManager } from "../../../common/socket/socket.manager";
import {
  UpdateListTaskPayload,
  CreateListTaskPayload,
  ReorderListTaskPayload,
} from "../interfaces/list.interface";

export class ListController {
  private service: ListService;

  constructor() {
    this.service = new ListService();
  }

  // ─── GET /api/list/projects/:projectId ─────────────────────────────────────
  /**
   * Returns the full List board for a project.
   * Response includes sections, tasks (flat, enriched), and task_count.
   */
  getBoard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const projectId = Number(req.params.projectId);

      const page = Number(req.query.page);
      const pageSize = Number(req.query.pageSize);
      const search = req.query.search as string | undefined;
      const sortBy = req.query.sortBy as string | undefined;
      const sortOrder = req.query.sortOrder as "asc" | "desc" | undefined;
      const status = req.query.status as string | undefined;
      const priority = req.query.priority as string | undefined;

      const params = {
        page,
        pageSize,
        search,
        sortBy,
        sortOrder,
        status,
        priority,
      };

      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(projectId)) throw new BadRequestException("Invalid project ID");

      const board = await this.service.getBoard(projectId, user.id , params);

      generalResponse({
        req,
        res,
        data: board,
        message: "List board fetched successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── POST /api/list/projects/:projectId/tasks ──────────────────────────────
  /**
   * Creates a task from the inline "+ Add task" row.
   * Broadcasts a real-time `column_updated` event so all viewers see the new row.
   */
  createTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const projectId = Number(req.params.projectId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(projectId)) throw new BadRequestException("Invalid project ID");

      const data: CreateListTaskPayload = req.body;

      const created = await this.service.createTask(projectId, user.id, data);

      SocketManager.broadcastKanbanUpdate(projectId, "column_updated", {
        source: "list",
        task: created,
        updated_by: user.id,
      });

      generalResponse({
        req,
        res,
        data: created,
        message: "Task created successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/list/tasks/:taskId ─────────────────────────────────────────
  /**
   * Updates a task from the List view (inline cell edit, detail panel save).
   * Broadcasts a real-time `column_updated` event via Socket.IO
   * so all other viewers see the row update live.
   *
   * Body: { title?, start_date?, due_date?, progress_pct?, status_id?, priority_id?, ... }
   */
  updateTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = Number(req.params.taskId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(taskId)) throw new BadRequestException("Invalid task ID");

      const data: UpdateListTaskPayload = req.body;

      const updated = await this.service.updateTask(taskId, user.id, data);

      SocketManager.broadcastKanbanUpdate(updated.project_id, "column_updated", {
        source: "list",
        task: updated,
        updated_by: user.id,
      });

      generalResponse({
        req,
        res,
        data: updated,
        message: "Task updated successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/list/tasks/:taskId/reorder ─────────────────────────────────
  /**
   * Moves a row to a new section group / display_order (drag handle reorder).
   * Broadcasts a real-time `card_moved` event, matching the Kanban convention.
   */
  reorderTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = Number(req.params.taskId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(taskId)) throw new BadRequestException("Invalid task ID");

      const data: ReorderListTaskPayload = req.body;

      const updated = await this.service.reorderTask(taskId, user.id, data);

      SocketManager.broadcastKanbanUpdate(updated.project_id, "card_moved", {
        source: "list",
        task: updated,
        updated_by: user.id,
      });

      generalResponse({
        req,
        res,
        data: updated,
        message: "Task reordered successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── DELETE /api/list/tasks/:taskId ─────────────────────────────────────────
  /**
   * Soft-deletes a task from the row's overflow menu.
   * Broadcasts a real-time `task_deleted` event.
   */
  deleteTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = Number(req.params.taskId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(taskId)) throw new BadRequestException("Invalid task ID");

      const task = await this.service.deleteTask(taskId, user.id);

      SocketManager.broadcastKanbanUpdate(task.project_id, "task_deleted", {
        source: "list",
        task_id: task.id,
        updated_by: user.id,
      });

      generalResponse({
        req,
        res,
        data: task,
        message: "Task deleted successfully",
      });
    } catch (err) {
      next(err);
    }
  };
}
