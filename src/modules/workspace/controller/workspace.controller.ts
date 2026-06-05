// Controller layer — only responsibility is handling HTTP.
// Read request → call service → send response.
// Zero business logic lives here.

import { NextFunction, Request, Response } from "express";
import WorkspaceService from "../service/workspace.service";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { CreateWorkspaceBody } from "../dto/workspace.dto";

export class WorkspaceController {
  private workspaceService: WorkspaceService;

  constructor() {
    this.workspaceService = new WorkspaceService();
  }

  // ------------------------------------------------------------------
  // POST /workspace
  // Body: { name: string }
  // Auth middleware must run before this — req.user.id must exist
  // ------------------------------------------------------------------
  public createWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const body = req.body as CreateWorkspaceBody;
      const workspace = await this.workspaceService.createWorkspace({
        name: body.name,
        //for testing take user_id as 0 until authentication module is ready
        // user_id: req.user?.id,
        user_id: 0,
      });

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace created successfully",
        statusCode: 201,
      });
    } catch (error) {
      next(error);
    }
  };

  // TODO: implement below — keeping stubs so routes don't break
  public getAllWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Will scope by req.user.id via workspace_members join
    } catch (error) {
      next(error);
    }
  };

  public getWorkspaceById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Will verify req.user.id is a member of this workspace
    } catch (error) {
      next(error);
    }
  };

  public updateWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Will verify req.user.id has ADMIN role in this workspace
    } catch (error) {
      next(error);
    }
  };

  public deleteWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Soft delete — sets deleted_at, only ADMIN can do this
    } catch (error) {
      next(error);
    }
  };
}
