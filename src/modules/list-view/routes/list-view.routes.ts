import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ListViewController } from "../controller/list-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class ListViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/list";
  public router = Router({ mergeParams: true });
  private controller = new ListViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /dashboard/workspaces/:workspaceId/projects/:projectId/list
     * Protected: user must be logged in.
     */
    this.router.get(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.listBoard
    );
  }
}
