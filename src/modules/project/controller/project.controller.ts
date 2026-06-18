import { Request, Response, NextFunction } from "express";
import ProjectService from "../service/project.service";
import { generalResponse } from "../../../common/helpers/response/general-response";

import { User } from "../../workspace/dto/workspace.dto";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";

export class ProjectController {
  private projectService = new ProjectService();

  // ----------------------------------------
  // POST /projects
  // ----------------------------------------
  public createProject = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const body = req.body;
      const currentUser = req.user;
      const user_id = currentUser?.id;
      if (!user_id) {
        throw new UnauthorizedException("Unauthorized");
      }
      
      const project = await this.projectService.createProject({
        ...body,
        workspace_id: Number(req.params.workspaceId),
        user_id: user_id,
      });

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



// ----------------------------------------
// GET /workspace/:workspaceId/projects/:projectId
// ----------------------------------------
public getProjectById = async (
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
        //if not number throw error
        if (isNaN(projectId)) {
           throw new BadRequestException("Invalid project id");
        }

        const project = await this.projectService.getProjectById(
            projectId,
            currentUser.id,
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
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
            throw new UnauthorizedException("Unauthorized");
        }

        const workspaceId = Number(
            req.params.workspaceId,
        );
        const projects =
            await this.projectService.getMyProjects(
                workspaceId,
                currentUser.id,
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

        const projectId = Number(
            req.params.projectId,
        );

        const project =
            await this.projectService.updateProject(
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

        const projectId = Number(
            req.params.projectId,
        );

        await this.projectService.deleteProject(
            projectId,
            currentUser.id,
        );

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
}