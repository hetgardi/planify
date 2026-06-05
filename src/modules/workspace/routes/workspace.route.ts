import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceController } from "../controller/workspace.controller";
import passport from "passport";

export class WorkspaceRoutes implements Routes {
  public path: string = "/workspace";
  public router: Router = Router();

  private workspaceController = new WorkspaceController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post("/", passport.authenticate("jwt", {session: false}),this.workspaceController.createWorkspace);
    this.router.get("/", passport.authenticate("jwt", {session: false}),this.workspaceController.getAllWorkspace);
    this.router.get("/:id", passport.authenticate("jwt", {session: false}),this.workspaceController.getWorkspaceById);
    this.router.put("/:id", passport.authenticate("jwt", {session: false}),this.workspaceController.updateWorkspace);
    this.router.delete("/:id", passport.authenticate("jwt", {session: false}),this.workspaceController.deleteWorkspace);
  }
}
