// Route layer — maps HTTP verbs + paths to controller methods.
// Nothing else lives here.

import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { WorkspaceController } from "../controller/workspace.controller";
<<<<<<< HEAD
// import { authMiddleware } from "../../../common/middlewares/auth.middleware";
// ↑ Uncomment this when your auth middleware is ready.
//   It should run before every route here to populate req.user
=======
import { AuthMiddleware } from "../../../middlewares/auth.middleware";
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433

export class WorkspaceRoutes implements Routes {
  public path: string = "/workspace";
  public router: Router = Router();

  private workspaceController = new WorkspaceController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
<<<<<<< HEAD
    // this.router.use(authMiddleware); // ← protect all workspace routes
    this.router.post("/", this.workspaceController.createWorkspace);
    this.router.get("/", this.workspaceController.getAllWorkspace);
    this.router.get("/:id", this.workspaceController.getWorkspaceById);
    this.router.put("/:id", this.workspaceController.updateWorkspace);
    this.router.delete("/:id", this.workspaceController.deleteWorkspace);
=======
    this.router.get("/invitations/pending", AuthMiddleware.authenticateAccessToken(), this.workspaceController.getPendingInvitations,
    );

    // // Superadmin route
    this.router.get("/all", this.workspaceController.getAllWorkspace);

    // Standard Workspace CRUD
    this.router.post("/", AuthMiddleware.authenticateAccessToken(), this.workspaceController.createWorkspace);
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.workspaceController.getMyWorkspace);
    this.router.get("/:id", AuthMiddleware.authenticateAccessToken(), this.workspaceController.getWorkspaceById);
    this.router.put("/:id", AuthMiddleware.authenticateAccessToken(),this.workspaceController.updateWorkspace);
    this.router.delete("/:id", AuthMiddleware.authenticateAccessToken(), this.workspaceController.deleteWorkspace);

    // Superadmin route
    this.router.get("/all", AuthMiddleware.authenticateAccessToken(), this.workspaceController.getAllWorkspace);

    // Workspace Invitations
    this.router.post("/:id/invite", AuthMiddleware.authenticateAccessToken(), this.workspaceController.inviteToWorkspace);
    // this.router.post("/invitations/:invitationId/accept", this.workspaceController.acceptInvitation);
    // this.router.post("/invitations/:invitationId/decline", this.workspaceController.declineInvitation);
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
  }
}
