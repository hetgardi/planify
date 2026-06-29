import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { GanttController } from "../controller/gantt.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { GanttValidator } from "../validation/gantt.validation";

export class GanttRoutes implements Routes {
  public path: string = "/api/gantt";
  public router: Router = Router();

  private controller = new GanttController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /api/gantt/projects/:projectId
     * Returns the full Gantt board (sections with tasks, date_range, flat all_tasks).
     */
    this.router.get(
      "/projects/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(GanttValidator.GetBoard, "params"),
      this.controller.getBoard
    );

    /**
     * PATCH /api/gantt/tasks/:taskId
     * Update task from the Gantt chart (drag bar, resize, progress click).
     * Body: { start_date?, due_date?, progress_pct?, status_id?, priority_id?, title? }
     */
    this.router.patch(
      "/tasks/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(GanttValidator.TaskParam, "params"),
      ValidationMiddleware.validate(GanttValidator.UpdateTask, "body"),
      this.controller.updateTask
    );
  }
}
