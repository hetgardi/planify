import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceViewController } from "../controller/workspace-view.controller";

export class WorkspaceViewRoutes implements Routes {
  public path = "/workspaces"; // Browser URL: localhost:3000/workspaces
  public router = Router();
  private controller = new WorkspaceViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Show the list of all workspaces + pending invites
    this.router.get("/", this.controller.index);

    // Show a specific workspace dashboard
    this.router.get("/view/:id", this.controller.detail);
  }
}
