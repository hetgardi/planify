import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceController } from "../controller/workspace.controller";

export class WorkspaceRoutes implements Routes {
  public path: string = "/workspace";
  public router: Router = Router();

  private workspaceController = new WorkspaceController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post("/", this.workspaceController.createWorkspace);
    this.router.get("/", this.workspaceController.getMyWorkspace);
    this.router.get("/:id", this.workspaceController.getWorkspaceById);
    this.router.put("/:id", this.workspaceController.updateWorkspace);
    this.router.delete("/:id", this.workspaceController.deleteWorkspace);

    //only SUPERADMIN can access
    this.router.get("/all", this.workspaceController.getAllWorkspace);
  }
}
