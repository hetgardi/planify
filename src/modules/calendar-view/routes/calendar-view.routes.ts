import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { CalendarViewController } from "../controller/calendar-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class CalendarViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/calendar";
  public router = Router({ mergeParams: true });
  private controller = new CalendarViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /dashboard/workspaces/:workspaceId/projects/:projectId/calendar
     * Protected: user must be logged in.
     */
    this.router.get(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.calendarBoard
    );
  }
}
