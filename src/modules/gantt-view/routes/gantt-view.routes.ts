import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { GanttViewController } from "../controller/gantt-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class GanttViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/gantt";
  public router = Router({ mergeParams: true });
  private controller = new GanttViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /dashboard/workspaces/:workspaceId/projects/:projectId/gantt
     * Protected: user must be logged in.
     */
    this.router.get(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.ganttBoard
    );
  }
}
