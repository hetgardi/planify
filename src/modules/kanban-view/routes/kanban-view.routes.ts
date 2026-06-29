import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { KanbanViewController } from "../controller/kanban-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class KanbanViewRoutes implements Routes {
  public path = "/dashboard/workspaces/:workspaceId/projects/:projectId/kanban";
  public router = Router({ mergeParams: true });
  private controller = new KanbanViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.controller.kanbanBoard);
  }
}
