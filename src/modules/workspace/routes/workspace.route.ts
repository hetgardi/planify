// Route layer — maps HTTP verbs + paths to controller methods.
// Nothing else lives here.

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
    this.router.get(
      "/invitations/pending",
      this.workspaceController.getPendingInvitations,
    );

    // // Superadmin route
    this.router.get("/all", this.workspaceController.getAllWorkspace);

    // Standard Workspace CRUD
    this.router.post("/", this.workspaceController.createWorkspace);
    this.router.get("/", this.workspaceController.getMyWorkspace);
    this.router.get("/:id", this.workspaceController.getWorkspaceById);
    this.router.put("/:id", this.workspaceController.updateWorkspace);
    this.router.delete("/:id", this.workspaceController.deleteWorkspace);

    // Workspace Invitations
    this.router.post("/:id/invite", this.workspaceController.inviteToWorkspace);

    // Get all sent invitations for a specific workspace (To see status: pending, accepted, declined)
    this.router.get(
      "/:id/invitations/stats",
      this.workspaceController.getWorkspaceInvitations,
    );

    this.router.patch(
      "/invitations/:invitationId/accept",
      this.workspaceController.acceptInvitation,
    );
    this.router.patch(
      "/invitations/:invitationId/decline",
      this.workspaceController.declineInvitation,
    );
  }
}
