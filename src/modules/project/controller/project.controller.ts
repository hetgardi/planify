import { Request, Response, NextFunction } from "express";
import ProjectService from "../service/project.service";
import { generalResponse } from "../../../common/helpers/response/general-response";

import { User } from "../../workspace/dto/workspace.dto";
import { BadRequestException } from "../../../common/helpers/response/http-exception";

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

      // testing only (remove later)
      req.user = req.user || ({} as User);
      (req.user as User).id = 1;
      console.log("form controller", body);
      
      const project = await this.projectService.createProject({
        ...body,
        // workspace_id: Number(req.params.workspaceId),  //get workspace id from params
        user_id: (req.user as User).id,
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
        // temporary testing user
        req.user = req.user || ({} as User);
        (req.user as User).id = 1;

        const projectId = Number(req.params.projectId);
        //if not number throw error
        if (isNaN(projectId)) {
           throw new BadRequestException("Invalid project id");
        }

        const project = await this.projectService.getProjectById(
            projectId,
            (req.user as User).id,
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

        // temporary testing
        req.user = req.user || ({} as User);
        (req.user as User).id = 1;

        const workspaceId = Number(
            req.params.workspaceId,
        );
        console.log("in getMyProjects controller",workspaceId);
        const projects =
            await this.projectService.getMyProjects(
                workspaceId,
                (req.user as User).id,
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

        req.user = req.user || ({} as User);
        (req.user as User).id = 1;

        const projectId = Number(
            req.params.projectId,
        );

        const project =
            await this.projectService.updateProject(
                projectId,
                (req.user as User).id,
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

        // testing only
        req.user = req.user || ({} as User);
        (req.user as User).id = 1;

        const projectId = Number(
            req.params.projectId,
        );

        await this.projectService.deleteProject(
            projectId,
            (req.user as User).id,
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