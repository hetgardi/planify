// Controller layer — only responsibility is handling HTTP.
// Read request → call service → send response.
// Zero business logic lives here.

import { NextFunction, Request, Response } from "express";
import WorkspaceService from "../service/workspace.service";
import { generalResponse } from "../../../common/helpers/response/general-response";
import { CreateWorkspaceBody } from "../dto/workspace.dto";
import { BadRequestException } from "../../../common/helpers/response/http-exception";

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
        user_id: 1,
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

  public getAllWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const workspace = await this.workspaceService.getAllWorkspace();
      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspaces fetched successfully",
        statusCode: 200,
      });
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
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }

      const workspace =
        await this.workspaceService.getWorkspaceById(workspaceId);

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error); // Sends the NotFoundException to your global error handler
    }
  };

  public updateWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Will verify req.user.id has ADMIN role in this workspace
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }

      const workspace = await this.workspaceService.updateWorkspace(
        workspaceId,
        req.body,
      );

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace updated successfully",
        statusCode: 200,
      });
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
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }

      const workspace =
        await this.workspaceService.deleteWorkspace(workspaceId);

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace deleted successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };
}
