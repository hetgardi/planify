import { Request, Response, NextFunction } from "express";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { CalendarService } from "../service/calendar.service";
import { SocketManager } from "../../../common/socket/socket.manager";
import { UpdateCalendarTaskPayload } from "../interfaces/calendar.interface";

export class CalendarController {
  private service: CalendarService;

  constructor() {
    this.service = new CalendarService();
  }

  // ─── GET /api/calendar/projects/:projectId ────────────────────────────────
  /**
   * Returns the full Calendar board for a project.
   * Response includes scheduled_tasks, unscheduled_tasks, and date_range.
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
        message: "Calendar board fetched successfully",
      });
    } catch (err) {
      next(err);
    }
  };

  // ─── PATCH /api/calendar/tasks/:taskId ─────────────────────────────────────
  /**
   * Updates a task from the Calendar (drag to new day, resize, detail panel save).
   * Broadcasts a real-time `column_updated` event via Socket.IO
   * so all other viewers see the event move live.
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

      const data: UpdateCalendarTaskPayload = req.body;

      const updated = await this.service.updateTask(taskId, user.id, data);

      // Broadcast to everyone viewing this project's Calendar
      SocketManager.broadcastKanbanUpdate(updated.project_id, "column_updated", {
        source: "calendar",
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
