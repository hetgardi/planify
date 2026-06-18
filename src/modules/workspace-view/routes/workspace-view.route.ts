import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceViewController } from "../controller/workspace-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class WorkspaceViewRoutes implements Routes {
  public path = "/dashboard/workspaces";
  public router = Router({ mergeParams: true });
  private controller = new WorkspaceViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.controller.workspace);
    this.router.get("/create", AuthMiddleware.authenticateAccessToken(), this.controller.createWorkspace);
    this.router.get("/pending", AuthMiddleware.authenticateAccessToken(), this.controller.pendingInvitations);
    this.router.get("/:id", AuthMiddleware.authenticateAccessToken(), this.controller.workspaceDetails);
  }
}
