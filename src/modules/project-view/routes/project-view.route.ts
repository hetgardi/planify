import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ProjectViewController } from "../controller/project-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class ProjectViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects";
  public router = Router({ mergeParams: true });
  private controller = new ProjectViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.controller.project);
    this.router.get("/create", AuthMiddleware.authenticateAccessToken(), this.controller.createProject);
    this.router.get("/:projectId", AuthMiddleware.authenticateAccessToken(), this.controller.projectDetails);
  }
}
