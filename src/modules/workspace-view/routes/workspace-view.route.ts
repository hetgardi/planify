import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceViewController } from "../controller/workspace-view.controller";

export class WorkspaceViewRoutes implements Routes {
  public path = "/dashboard/workspaces";
  public router = Router();
  private controller = new WorkspaceViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", this.controller.workspace);
    this.router.get("/create", this.controller.createWorkspace);
  }
}
