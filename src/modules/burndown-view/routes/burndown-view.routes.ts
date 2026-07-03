import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { BurndownViewController } from "../controller/burndown-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class BurndownViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/burndown";
  public router = Router({ mergeParams: true });
  private controller = new BurndownViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /dashboard/workspaces/:workspaceId/projects/:projectId/burndown
     * Protected: user must be logged in.
     */
    this.router.get(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.burndownBoard
    );
  }
}
