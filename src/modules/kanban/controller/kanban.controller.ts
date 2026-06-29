import { Request, Response, NextFunction } from "express";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { KanbanService } from "../service/kanban.service";
import { SocketManager } from "../../../common/socket/socket.manager";
import {
  MoveTaskPayload,
  UpdateTaskKanbanPayload,
  ReorderSectionsPayload,
} from "../interfaces/kanban.interface";

export class KanbanController {
  private service: KanbanService;

  constructor() {
    this.service = new KanbanService();
  }

  // ─── GET /api/kanban/projects/:projectId ──────────────────────────────────
  /**
   * Returns the full Kanban board (columns with tasks + unsectioned tasks)
   * for the given project.
   */
  getBoard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const projectId = Number(req.params.projectId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(projectId)) throw new BadRequestException("Invalid project ID");

      const board = await this.service.getBoard(projectId, user.id);

      generalResponse({
        req,
        res,
        data: board,
        message: "Kanban board fetched successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/kanban/tasks/:taskId/move ────────────────────────────────
  /**
   * Moves a task to a new section (column) and/or updates its status.
   * Broadcasts a real-time `card_moved` event via Socket.IO.
   *
   * Body: { new_section_id: number|null, new_status_id?: number, new_priority_id?: number }
   */
  moveTask = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = Number(req.params.taskId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(taskId)) throw new BadRequestException("Invalid task ID");

      const payload: MoveTaskPayload = {
        task_id: taskId,
        new_section_id: req.body.new_section_id ?? null,
        new_status_id: req.body.new_status_id,
        new_priority_id: req.body.new_priority_id,
      };

      const updated = await this.service.moveTask(taskId, user.id, payload);

      // Broadcast to everyone viewing this project's kanban board
      SocketManager.broadcastKanbanUpdate(updated.project_id, "card_moved", {
        task: updated,
        moved_by: user.id,
      });

      generalResponse({
        req,
        res,
        data: updated,
        message: "Task moved successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/kanban/tasks/:taskId ─────────────────────────────────────
  /**
   * Inline-edits a task card (title, status, priority, due date, etc.).
   * Broadcasts a `column_updated` event via Socket.IO.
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

      const data: UpdateTaskKanbanPayload = req.body;

      const updated = await this.service.updateTask(taskId, user.id, data);

      // Broadcast update to everyone on this board
      SocketManager.broadcastKanbanUpdate(updated.project_id, "column_updated", {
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

  // ─── PATCH /api/kanban/projects/:projectId/sections/reorder ──────────────
  /**
   * Reorders sections (column drag-and-drop on the board).
   *
   * Body: { sections: [{ id: number, display_order: number }] }
   */
  reorderSections = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const projectId = Number(req.params.projectId);
      const user = req.user as any;

      if (!user?.id) throw new BadRequestException("Authenticated user not found");
      if (isNaN(projectId)) throw new BadRequestException("Invalid project ID");

      const payload: ReorderSectionsPayload = {
        sections: req.body.sections,
      };

      const result = await this.service.reorderSections(
        projectId,
        user.id,
        payload
      );

      // Broadcast column reorder to all watchers
      SocketManager.broadcastKanbanUpdate(projectId, "column_updated", {
        type: "sections_reordered",
        sections: payload.sections,
        updated_by: user.id,
      });

      generalResponse({ req, res, data: result, message: result.message });
    } catch (err) {
      next(err);
    }
  };
}
