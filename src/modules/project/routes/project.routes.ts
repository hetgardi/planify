import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ProjectController } from "../controller/project.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { ProjectValidator } from "../validation/project.validation";

export class ProjectRoutes implements Routes {
  public path = "/workspace/:workspaceId/projects";
  public router = Router({ mergeParams: true });
  private controller = new ProjectController();
  constructor() {
    this.initializeRoutes();
  }
  private initializeRoutes(): void {
    this.router.get(
      "/:projectId/invitation/status",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getProjectInvitationStatus,
    );

    //get all project members for selection dropdown
    this.router.get(
      "/:projectId/members-short",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getProjectMembersForSelect,
    );

    this.router.post(
      "/",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ProjectValidator.CreateProject),
      this.controller.createProject,
    );
    this.router.get(
      "/myProjects",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getMyProjects,
    );
    this.router.get(
      "/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getProjectById,
    );
    this.router.put(
      "/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ProjectValidator.UpdateProject),
      this.controller.updateProject,
    );
    
    this.router.delete(
      "/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.deleteProject,
    );

    this.router.get(
      "/:projectId/roles",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getAvailableRoles,
    );

    // this.router.get(
    //   "/:projectId/permissions",
    //   AuthMiddleware.authenticateAccessToken(),
    //   this.controller.getProjectPermissions,
    // );

    this.router.post(
      "/:projectId/roles",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.createProjectRole,
    );

    this.router.post(
      "/:projectId/invite",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.sendInvitationToProject,
    );

    this.router.get(
      "/:projectId/members",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.getProjectMembers,
    );

    this.router.post(
      "/:projectId/members",
      AuthMiddleware.authenticateAccessToken(),
      this.controller.addMemberToProject,
    );
  }
}
