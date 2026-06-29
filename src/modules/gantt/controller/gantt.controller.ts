import { Request, Response, NextFunction } from "express";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { GanttService } from "../service/gantt.service";
import { SocketManager } from "../../../common/socket/socket.manager";
import { UpdateGanttTaskPayload } from "../interfaces/gantt.interface";

export class GanttController {
  private service: GanttService;

  constructor() {
    this.service = new GanttService();
  }

  // ─── GET /api/gantt/projects/:projectId ───────────────────────────────────
  /**
   * Returns the full Gantt board for a project.
   * Response includes sections with tasks, flat all_tasks array,
   * date_range, and enriched task fields.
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
        message: "Gantt board fetched successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/gantt/tasks/:taskId ──────────────────────────────────────
  /**
   * Updates a task from the Gantt chart (date drag, resize, progress update).
   * Broadcasts a real-time `gantt_task_updated` event via Socket.IO
   * so all other viewers see the bar move live.
   *
   * Body: { start_date?, due_date?, progress_pct?, status_id?, priority_id? }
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

      const data: UpdateGanttTaskPayload = req.body;

      const updated = await this.service.updateTask(taskId, user.id, data);

      // Broadcast to everyone viewing this project's Gantt chart
      SocketManager.broadcastKanbanUpdate(updated.project_id, "column_updated", {
        source: "gantt",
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
}
