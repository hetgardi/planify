import { Request, Response, NextFunction } from "express";
import ProjectService from "../service/project.service";
import { generalResponse } from "../../../common/helpers/response/general-response";

import { User } from "../../workspace/dto/workspace.dto";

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

      const project = await this.projectService.createProject({
        ...body,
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
}