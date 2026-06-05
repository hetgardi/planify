// Route layer — maps HTTP verbs + paths to controller methods.
// Nothing else lives here.

import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceController } from "../controller/workspace.controller";
// import { authMiddleware } from "../../../common/middlewares/auth.middleware";
// ↑ Uncomment this when your auth middleware is ready.
//   It should run before every route here to populate req.user

export class WorkspaceRoutes implements Routes {
  public path: string = "/workspace";
  public router: Router = Router();

  private workspaceController = new WorkspaceController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // this.router.use(authMiddleware); // ← protect all workspace routes
    this.router.post("/", this.workspaceController.createWorkspace);
    this.router.get("/", this.workspaceController.getAllWorkspace);
    this.router.get("/:id", this.workspaceController.getWorkspaceById);
    this.router.put("/:id", this.workspaceController.updateWorkspace);
    this.router.delete("/:id", this.workspaceController.deleteWorkspace);
  }
}
