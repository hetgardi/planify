// controller for workspace

import { NextFunction, Request, Response } from "express";
import WorkspaceService from "../service/workspace.service";
import { generalResponse } from "../../../common/helpers/response/general-response";

export class WorkspaceController {
  private workspaceService: WorkspaceService;

  constructor() {
    this.workspaceService = new WorkspaceService();
  }

  // create workspace
 /*  public createWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const workspace = await this.workspaceService.createWorkspace({
        ...req.body,
        user_id: req.user?.id
      });

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace created successfully",
        statusCode: 201
      });
    } catch (error) {
      next(error);
    }
  }; */

  // get all workspace
  public getAllWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
    } catch (error) {
      next(error);
    }
  };

  // get workspace by id
  public getWorkspaceById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // validate request
    } catch (error) {
      next(error);
    }
  };

  // update workspace
  public updateWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // validate request
    } catch (error) {
      next(error);
    }
  };

  // delete workspace
  public deleteWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // validate request
    } catch (error) {
      next(error);
    }
  };
}
