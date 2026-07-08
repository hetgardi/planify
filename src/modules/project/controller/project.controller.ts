import { Request, Response, NextFunction } from "express";
import ProjectService from "../service/project.service";
import { generalResponse } from "../../../common/helpers/response/general-response";

import { User } from "../../workspace/dto/workspace.dto";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";
import { CreateProjectData } from "../dto/project.dto";

export class ProjectController {
  private projectService = new ProjectService();

  public createProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const body = req.body as CreateProjectData;
      const currentUser = req.user;
      const user_id = currentUser?.id;
      if (!user_id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const project = await this.projectService.createProject(
        body,
        Number(req.params.workspaceId),
        user_id,
      );

      generalResponse({
        req,
        res,
        data: project,
        message: "Project created successfully",
        statusCode: 201,
      });
    } catch (error) {
      next(error);
    }
  };

  public sendInvitationToProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user;
      if (!currentUser || !currentUser.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);
      const workspaceId = Number(req.params.workspaceId);
      const invitedById = currentUser.id;
      console.log("req.body email is ", req.body.email);

      const { email, role_id } = req.body;
      console.log("project invitation role id", role_id, "userid", email);

      if (!email) {
        throw new BadRequestException("Email is required");
      }

      if (!role_id) {
        throw new BadRequestException("roles are required");
      }

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      await this.projectService.sendInvitationToProject(
        projectId,
        workspaceId,
        invitedById,
        email,
        role_id,
      );

      generalResponse({
        req,
        res,
        data: null,
        message: "Invitation sent successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  public getProjectMembersForSelect = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user;
      if (!currentUser || !currentUser.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      const members = await this.projectService.getProjectMembersForSelect(projectId);

      generalResponse({
        req,
        res,
        data: members,
        message: "Project members fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  public addMemberToProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user;
      if (!currentUser || !currentUser.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);
      const user_id = currentUser.id;
      // const invitedById = currentUser.id;
      const { invitedById, role_id, status_id } = req.body;

      if (!user_id || !role_id || !status_id) {
        throw new BadRequestException(
          "user_id, role_id, and status_id are required",
        );
      }

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }
      console.log(
        "project id",
        projectId,
        "invitedbt",
        invitedById,
        "user id",
        user_id,
        "roleid",
        role_id,
        "status id",
        status_id,
      );

      await this.projectService.addMemberToProject(
        projectId,
        invitedById,
        user_id,
        role_id,
        status_id,
      );

      generalResponse({
        req,
        res,
        data: null,
        message: "Member added to project successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  // ----------------------------------------
  // GET /workspace/:workspaceId/projects/:projectId
  // ----------------------------------------
  public getProjectById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user;
      if (!currentUser || !currentUser.id) {
        throw new UnauthorizedException("Unauthorized");
      }
      const user_id = currentUser.id;

      const projectId = Number(req.params.projectId);
      const workspace_id = Number(req.params.workspaceId);

      // if projectId is not a number throw error
      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      // if workspace_id is not a number throw error
      if (isNaN(workspace_id) || !workspace_id) {
        throw new BadRequestException("Invalid workspace id");
      }

      const project = await this.projectService.getProjectById(
        projectId,
        user_id,
      );

      generalResponse({
        req,
        res,
        data: project,
        message: "Project fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  // ----------------------------------------
  // GET /workspace/:workspaceId/projects/myProjects
  // ----------------------------------------
  public getMyProjects = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user;
      if (!currentUser || !currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const workspaceId = Number(req.params.workspaceId);

      if (isNaN(workspaceId) || !workspaceId) {
        throw new BadRequestException("Invalid workspace id");
      }

      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
      const search = req.query.search ? (req.query.search as string) : '';

      const projects = await this.projectService.getMyProjects(
        workspaceId,
        currentUser.id,
        page,
        limit,
        search
      );

      generalResponse({
        req,
        res,
        data: projects,
        message: "Projects fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  // ----------------------------------------
  // PUT /workspace/:workspaceId/projects/:projectId
  // ----------------------------------------
  public updateProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      const project = await this.projectService.updateProject(
        projectId,
        currentUser.id,
        req.body,
      );

      generalResponse({
        req,
        res,
        data: project,
        message: "Project updated successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  // ----------------------------------------
  // DELETE /workspace/:workspaceId/projects/:projectId
  // ----------------------------------------
  public deleteProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      await this.projectService.deleteProject(projectId, currentUser.id);

      generalResponse({
        req,
        res,
        data: null,
        message: "Project deleted successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  public getAvailableRoles = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      const roles = await this.projectService.getAvailableRoles(projectId);

      generalResponse({
        req,
        res,
        data: roles,
        message: "Roles fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //-------------------------------------
  // POST /workspace/:workspaceId/projects/:projectId/roles
  //-------------------------------------
  public createProjectRole = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }
      const user_id = currentUser.id;
      const projectId = Number(req.params.projectId);

      const project = await this.projectService.createProjectRole(
        projectId,
        req.body,
        user_id
      );

      generalResponse({
        req,
        res,
        data: project,
        message: "Project role created successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //-----------------------\
  // GET /workspace/:workspaceId/projects/:projectId/permissions
  public getProjectPermissions = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      // const permissions = await this.projectService.getProjectPermissions(
      //   projectId,
      //   currentUser.id,
      // );

      generalResponse({
        req,
        res,
        // data: permissions,
        message: "Permissions fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //------------------------------------
  // GET /invitation/pending
  //------------------------------------
  public getProjectInvitationStatus = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }
      const user_id = currentUser.id;
      const projectId = Number(req.params.projectId);
      const workspaceId = Number(req.params.workspaceId);

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      const projects = await this.projectService.getProjectInvitationStatus(
        projectId,
        workspaceId,
        user_id,
      );

      generalResponse({
        req,
        res,
        data: projects,
        message: "Pending invitations fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //------------------
  // get project memebers
  //------------------
  public getProjectMembers = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const currentUser = req.user as User | undefined;
      if (!currentUser?.id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const projectId = Number(req.params.projectId);

      if (isNaN(projectId) || !projectId) {
        throw new BadRequestException("Invalid project id");
      }

      const members = await this.projectService.getProjectMembers(
        projectId,
        currentUser.id,
      );

      generalResponse({
        req,
        res,
        data: members,
        message: "Project members fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };
}
