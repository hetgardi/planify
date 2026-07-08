// Route layer — maps HTTP verbs + paths to controller methods.
// Nothing else lives here.

import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceController } from "../controller/workspace.controller";
import { AuthMiddleware, ValidationMiddleware } from "../../../middlewares/auth.middleware";
import { WorkspaceValidator } from "../validation/workspace.validation";

export class WorkspaceRoutes implements Routes {
  public path: string = "/workspace";
  public router: Router = Router();

  private workspaceController = new WorkspaceController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // get all pending workspace invitations for user
    this.router.get(
      "/invitations/pending",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getPendingInvitations,
    );

    // get project template list
    this.router.get(
      "/project/template",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getProjectTemplateList,
    );

    // // Superadmin route
    this.router.get(
      "/all",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getAllWorkspace,
    );

    // Standard Workspace CRUD
    this.router.post(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(WorkspaceValidator.CreateWorkspace),
      this.workspaceController.createWorkspace,
    );
    this.router.get(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getMyWorkspace,
    );
    this.router.get(
      "/:id",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getWorkspaceById,
    );
    
    this.router.put(
      "/:id",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(WorkspaceValidator.UpdateWorkspace),
      this.workspaceController.updateWorkspace,
    );
    this.router.delete(
      "/:id",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.deleteWorkspace,
    );

    //get members of workspace
    this.router.get(
      "/:id/members",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getWorkspaceMembers,
    );

    // Workspace Invitations
    this.router.post(
      "/:id/invite",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(WorkspaceValidator.InviteToWorkspace),
      this.workspaceController.inviteToWorkspace,
    );

    // Get all sent invitations for a specific workspace (To see status: pending, accepted, declined)
    this.router.get(
      "/:id/invitations/stats",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getWorkspaceInvitations,
    );

    this.router.patch(
      "/invitations/:invitationId/accept",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.acceptInvitation,
    );
    this.router.patch(
      "/invitations/:invitationId/decline",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.declineInvitation,
    );

    // Accept / decline Project Invitations
    this.router.patch(
      "/project/invitation/:invitationId/:action",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.processProjectInvitation,
    );

    // CRUD for role and permission
    this.router.get(
      "/:id/roles",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getRolePermissions,
    );

    this.router.get(
      "/:id/permissions",
      AuthMiddleware.authenticateAccessToken(),
      this.workspaceController.getWorkspacePermissions,
    );

    this.router.post(
      "/:id/roles",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(WorkspaceValidator.CreateRolePermissions),
      this.workspaceController.createRolePermissions,
    );

    // update and delete role and permission implements later
    this.router.put(
      "/:id/roles/:roleId",
      AuthMiddleware.authenticateAccessToken(),
      // this.workspaceController.ubpdateRolePermissions,
    );
    this.router.delete(
      "/:id/roles/:roleId",
      AuthMiddleware.authenticateAccessToken(),
      // this.workspaceController.deleteRolePermissions,
    );
  }
}
