// Controller layer — only responsibility is handling HTTP.
// Read request → call service → send response.
// Zero business logic lives here.

import { NextFunction, Request, Response } from "express";
import WorkspaceService from "../service/workspace.service";
import { generalResponse } from "../../../common/helpers/response/general-response";
<<<<<<< HEAD
import { CreateWorkspaceBody } from "../dto/workspace.dto";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
=======
import {
  CreateWorkspaceBody,
  User,
  WorkspaceInvitation,
} from "../dto/workspace.dto";
import {
  BadRequestException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433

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
<<<<<<< HEAD
      const workspace = await this.workspaceService.createWorkspace({
        name: body.name,
        //for testing take user_id as 0 until authentication module is ready
        user_id: 1,
=======

      // for testing purpose only
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      // remove above three line after authentication is implemented

      const workspace = await this.workspaceService.createWorkspace({
        name: body.name,
        user_id: (req.user as User).id,
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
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

<<<<<<< HEAD
=======
  //------------------------------------------------------------------
  // get all workspace only for superadmin
  // GET /workspace/all
  //------------------------------------------------------------------
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
  public getAllWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
<<<<<<< HEAD
=======
      //only super admin can access

      // for testing purpose only
      req.user = req.user || ({} as User);
      (req.user as User).role = "SUPERADMIN";
      // remove above two line after authentication is implemented

      if ((req.user as User).role !== "SUPERADMIN") {
        throw new UnauthorizedException("Unauthorized");
      }
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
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

<<<<<<< HEAD
=======
  //------------------------------------------------------------------
  // get workspace by user id only for superadmin
  // GET /workspace/
  //------------------------------------------------------------------

  public getMyWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      req.user = req.user || ({} as User);
      (req.user as User).id = 2;
      const user_id = (req.user as User).id;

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
  // get workspace by id
  // GET /workspace/:id
  //------------------------------------------------------------------

>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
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

<<<<<<< HEAD
=======
  //------------------------------------------------------------------
  // update workspace (only superadmin and workspace admin)
  // PUT /workspace/:id
  //------------------------------------------------------------------

>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
  public updateWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
<<<<<<< HEAD
      // Will verify req.user.id has ADMIN role in this workspace
=======
      // Will verify req.user.id has ADMIN role in this workspace_member
      req.user = req.user || ({} as User);
      (req.user as User).id = 4;
      (req.user as User).role = "SUPERADMIN";
      // remove above two lines after authentication is implemented

>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
<<<<<<< HEAD
=======
      // only superadmin and workspace admin can update workspace
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const isAdmin = await this.workspaceService.isWorkspaceAdmin(
            workspaceId,
            (req.user as User).id,
          );

          if (!isAdmin) {
            throw new UnauthorizedException(
              "You are not an admin of this workspace",
            );
          }
        }
      }
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433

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

<<<<<<< HEAD
=======
  //------------------------------------------------------------------
  // delete workspace (only superadmin and workspace admin)
  // DELETE /workspace/:id
  //------------------------------------------------------------------

>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
  public deleteWorkspace = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
<<<<<<< HEAD
=======
      req.user = req.user || ({} as User);
      (req.user as User).id = 4;
      (req.user as User).role = "SUPERADMIN";
      // remove above two lines after authentication is implemented

>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
      // Soft delete — sets deleted_at, only ADMIN can do this
      const workspaceId = parseInt(req.params.id as string, 10);

      if (isNaN(workspaceId)) {
        return next(new BadRequestException("Invalid workspace ID format"));
      }
<<<<<<< HEAD
=======
      // only superadmin and workspace admin can delete workspace
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const isAdmin = await this.workspaceService.isWorkspaceAdmin(
            workspaceId,
            (req.user as User).id,
          );

          if (!isAdmin) {
            throw new UnauthorizedException(
              "You are not an admin of this workspace",
            );
          }
        }
      }
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433

      const workspace =
        await this.workspaceService.deleteWorkspace(workspaceId);

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Workspace deleted successfully",
        statusCode: 200,
      });
<<<<<<< HEAD
=======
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
          const isAdmin = await this.workspaceService.isWorkspaceAdmin(
            workspaceId,
            (req.user as User).id,
          );

          if (!isAdmin) {
            throw new UnauthorizedException(
              "You are not an admin of this workspace",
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
      (req.user as User).id = 6;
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
      // only superadmin and workspace admin can get workspace invitations
      if ((req.user as User).role !== "SUPERADMIN") {
        {
          const isAdmin = await this.workspaceService.isWorkspaceAdmin(
            workspaceId,
            (req.user as User).id,
          );

          if (!isAdmin) {
            throw new UnauthorizedException(
              "You are not an admin of this workspace",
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
      (req.user as User).id = 5;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      const invitationId = parseInt(req.params.invitationId as string, 10);

      if (isNaN(invitationId)) {
        return next(new BadRequestException("Invalid invitation ID format"));
      }

      const workspace = await this.workspaceService.acceptInvitation(
        invitationId,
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
      (req.user as User).id = 6;
      (req.user as User).role = "USER";
      // remove above two lines after authentication is implemented

      const invitationId = parseInt(req.params.invitationId as string, 10);

      if (isNaN(invitationId)) {
        return next(new BadRequestException("Invalid invitation ID format"));
      }

      const workspace = await this.workspaceService.rejectInvitation(
        invitationId,
        (req.user as User).id,
      );

      generalResponse({
        req,
        res,
        data: workspace,
        message: "Invitation declined successfully",
        statusCode: 200,
      });
>>>>>>> 62c2c64301b7830251f21fc65bee06e4c5de1433
    } catch (error) {
      next(error);
    }
  };
}
