"use strict";
// Route layer — maps HTTP verbs + paths to controller methods.
// Nothing else lives here.
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceRoutes = void 0;
const express_1 = require("express");
const workspace_controller_1 = require("../controller/workspace.controller");
class WorkspaceRoutes {
    constructor() {
        this.path = "/workspace";
        this.router = (0, express_1.Router)();
        this.workspaceController = new workspace_controller_1.WorkspaceController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get("/invitations/pending", this.workspaceController.getPendingInvitations);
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
        this.router.get("/:id/invitations/stats", this.workspaceController.getWorkspaceInvitations);
        this.router.post("/invitations/:invitationId/accept", this.workspaceController.acceptInvitation);
        this.router.post("/invitations/:invitationId/decline", this.workspaceController.declineInvitation);
    }
}
exports.WorkspaceRoutes = WorkspaceRoutes;
