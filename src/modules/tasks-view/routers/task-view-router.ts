import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { TaskViewController } from "../controllers/task-view-controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class TaskViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/tasks";
  public router = Router({ mergeParams: true });
  private controller = new TaskViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.controller.tasks);
    this.router.get("/:taskId", AuthMiddleware.authenticateAccessToken(), this.controller.taskDetails);
  }
}
