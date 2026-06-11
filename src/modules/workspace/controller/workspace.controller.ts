// Controller layer — only responsibility is handling HTTP.
// Read request → call service → send response.
// Zero business logic lives here.

import { NextFunction, Request, Response } from "express";
import WorkspaceService from "../service/workspace.service";
import { generalResponse } from "../../../common/helpers/response/general-response";
import {
  CreateWorkspaceBody,
  User,
  WorkspaceInvitation,
} from "../dto/workspace.dto";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";

export class WorkspaceController {
  private workspaceService: WorkspaceService;

  constructor() {
    this.workspaceService = new WorkspaceService();
  }

  // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  // Fix Anyone can create workspace and user become owner of workspace and roles and permission will be set after role added to workspace
  // POST /workspace
  // Body: { name: string }
  // Auth middleware must run before this — req.user.id must exist
  // ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  public createWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const body = req.body as CreateWorkspaceBody;

      // for testing purpose only
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      // remove above three line after authentication is implemented

      const workspace = await this.workspaceService.createWorkspace({
        user_id: (req.user as User).id,
        name: body.name,
        description: body.description,
        plan_id: body.plan_id || 1,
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

  //------------------------------------------------------------------
  // get all workspace only for superadmin
  // GET /workspace/all
  //------------------------------------------------------------------
  public getAllWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing purpose only
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      (req.user as User).role = "USER";
      // remove above three line after authentication is implemented

      if ((req.user as User).role !== "SUPERADMIN") {
        throw new UnauthorizedException("Unauthorized");
      }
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

  //------------------------------------------------------------------
  // get workspace by user id only for user
  // GET /workspace/
  //------------------------------------------------------------------

  public getMyWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      req.user = req.user || ({} as User);
      const user_id = (req.user as User).id || 2;

      if (!user_id) {
        throw new UnauthorizedException("Unauthorized");
      }

      const workspace =
        await this.workspaceService.getWorkspaceByUserId(user_id);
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

  //------------------------------------------------------------------
  // fix only mebers of workspace can access this workspace
  // get workspace by workspace id
  // GET /workspace/:id
  //------------------------------------------------------------------

  public getWorkspaceById = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing purpose only
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      (req.user as User).role = "USER";
      // remove above three line after authentication is implemented
      const workspaceId = parseInt(req.params.id as string, 10);
      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
      const isMember = await this.workspaceService.isMemberOfWorkspace(
        (req.user as User).id,
        workspaceId,
      );

      if (!isMember) {
        throw new UnauthorizedException(
          "You are not authorized to access this workspace",
        );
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

  //------------------------------------------------------------------
  // Fixed with new permission
  // update workspace (only superadmin and who has workspace.update permission)
  // PUT /workspace/:id
  //------------------------------------------------------------------
  public updateWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // Will verify req.user.id has ADMIN role in this workspace_member
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      (req.user as User).role = "SUPERADMIN";
      // remove above two lines after authentication is implemented

      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
      // only superadmin and workspace admin can update workspace
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const hasPermission = await this.workspaceService.hasPermission(
            (req.user as User).id,
            workspaceId,
            "workspace.update",
          );
          if (!hasPermission) {
            throw new UnauthorizedException(
              "You are not authorized to update this workspace",
            );
          }
        }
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

  //------------------------------------------------------------------
  // Fixed with new permission
  // delete workspace (only superadmin and workspace admin)
  // DELETE /workspace/:id
  //------------------------------------------------------------------

  public deleteWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      // Soft delete — sets deleted_at, only ADMIN can do this
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
      // only superadmin and permission have access to delete workspace
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const hasPermission = await this.workspaceService.hasPermission(
            (req.user as User).id,
            workspaceId,
            "workspace.delete",
          );

          if (!hasPermission) {
            throw new UnauthorizedException(
              "You are not authorized to delete this workspace",
            );
          }
        }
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

  //--------------------------------------
  // invite a user to workspace
  // POST /workspace/:id/invite
  // Body: { email: string }
  // Auth middleware must run before this — req.user.id must exist
  // ------------------------------------------------------------------
  public inviteToWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing only
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
      // only superadmin and workspace admin can invite to workspace
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const hasPermission = await this.workspaceService.hasPermission(
            (req.user as User).id,
            workspaceId,
            "workspace.invite",
          );
          if (!hasPermission) {
            throw new UnauthorizedException(
              "You are not authorized to invite someone to this workspace",
            );
          }
        }
      }

      const workspace = await this.workspaceService.inviteToWorkspace(
        workspaceId,
        req.body,
        (req.user as User).id,
      );

      generalResponse({
        req,
        res,
        data: workspace,
        message: "User invited successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //------------------------------------------------------------------
  // get pending req of user who is logged in
  // GET /workspace/invitations/pending
  // ------------------------------------------------------------------

  public getPendingInvitations = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing only
      req.user = req.user || ({} as User);
      (req.user as User).id = 28;
      (req.user as User).role = "USER";
      // remove above lines after authentication is implemented

      const userId = (req.user as User).id;

      const invitations =
        await this.workspaceService.getPendingInvitationsForUser(userId);

      generalResponse({
        req,
        res,
        data: invitations,
        message: "Pending invitations fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //--------------------------------------------------
  // GET//:id/invitations
  //-------------------------------------------------
  public getWorkspaceInvitations = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing only
      req.user = req.user || ({} as User);
      (req.user as User).id = 4;
      (req.user as User).role = "SUPERADMIN";
      // remove above two lines after authentication is implemented

      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
      // only superadmin and permission have access to get workspace invitations
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const hasPermission = await this.workspaceService.hasPermission(
            (req.user as User).id,
            workspaceId,
            "workspace.invite",
          );

          if (!hasPermission) {
            throw new UnauthorizedException(
              "You are not authorized to get workspace invitations",
            );
          }
        }
      }

      const invitations =
        await this.workspaceService.getWorkspaceInvitations(workspaceId);

      generalResponse({
        req,
        res,
        data: invitations,
        message: "Workspace invitations fetched successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //--------------------------------------------
  // accept invitation
  // POST /workspace/invitations/:invitationId/accept
  //--------------------------------------------

  public acceptInvitation = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing only
      req.user = req.user || ({} as User);
      (req.user as User).id = 28;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      const invitationId = parseInt(req.params.invitationId as string, 10);

      if (isNaN(invitationId)) {
        return next(new BadRequestException("Invalid invitation ID format"));
      }
      const { status_id } = req.body;
      const workspace = await this.workspaceService.acceptInvitation(
        invitationId,
        status_id,
        (req.user as User).id,
      );

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Invitation accepted successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };

  //------------------------------------
  // decline invitation
  // POST /workspace/invitations/:invitationId/decline
  //------------------------------------

  public declineInvitation = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      // for testing only
      req.user = req.user || ({} as User);
      (req.user as User).id = 28;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      const invitationId = parseInt(req.params.invitationId as string, 10);

      if (isNaN(invitationId)) {
        return next(new BadRequestException("Invalid invitation ID format"));
      }
      const { status_id } = req.body;

      const workspace = await this.workspaceService.rejectInvitation(
        invitationId,
        status_id,
        (req.user as User).id,
      );

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Invitation declined successfully",
        statusCode: 200,
      });
    } catch (error) {
      next(error);
    }
  };
}
