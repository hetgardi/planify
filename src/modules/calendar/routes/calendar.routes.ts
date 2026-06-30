import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { CalendarController } from "../controller/calendar.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { CalendarValidator } from "../validation/calendar.validation";

export class CalendarRoutes implements Routes {
  public path: string = "/api/calendar";
  public router: Router = Router();

  private controller = new CalendarController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /api/calendar/projects/:projectId
     * Returns the full Calendar board (scheduled_tasks, unscheduled_tasks, date_range).
     */
    this.router.get(
      "/projects/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(CalendarValidator.GetBoard, "params"),
      this.controller.getBoard
    );

    /**
     * PATCH /api/calendar/tasks/:taskId
     * Update task from the Calendar (drag to new day, resize, detail panel save).
     * Body: { start_date?, due_date?, progress_pct?, status_id?, priority_id?, title? }
     */
    this.router.patch(
      "/tasks/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(CalendarValidator.TaskParam, "params"),
      ValidationMiddleware.validate(CalendarValidator.UpdateTask, "body"),
      this.controller.updateTask
    );
  }
}
