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
import { catchAsync } from "../../../common/helpers/catch-async";
import { x } from "joi";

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
  public createWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const body = req.body as CreateWorkspaceBody;
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        console.log("==================================================");
        console.log(body);
        console.log("==================================================");

        const workspace = await this.workspaceService.createWorkspace({
          user_id: currentUser.id,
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
    },
  );

  //------------------------------------------------------------------
  // get all workspace only for superadmin
  // GET /workspace/all
  //------------------------------------------------------------------
  public getAllWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        if (
          !(await this.workspaceService.isPlatformSuperAdmin(currentUser.id))
        ) {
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
    },
  );

  //------------------------------------------------------------------
  // get workspace by user id only for user
  // GET /workspace/
  //------------------------------------------------------------------

  public getMyWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }
        console.log(currentUser.id);
        const workspace = await this.workspaceService.getWorkspaceByUserId(
          currentUser.id,
        );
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
    },
  );

  //------------------------------------------------------------------
  // fix only mebers of workspace can access this workspace
  // get workspace by workspace id
  // GET /workspace/:id
  //------------------------------------------------------------------

  public getWorkspaceById = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }
        const workspaceId = parseInt(req.params.id as string, 10);
        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        const isSuperAdmin = await this.workspaceService.isPlatformSuperAdmin(
          currentUser.id,
        );
        const isMember = isSuperAdmin
          ? true
          : await this.workspaceService.isMemberOfWorkspace(
              currentUser.id,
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
    },
  );

  //------------------------------------------------------------------
  // Fixed with new permission
  // update workspace (only superadmin and who has workspace.update permission)
  // PUT /workspace/:id
  //------------------------------------------------------------------
  public updateWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        const workspaceId = parseInt(req.params.id as string, 10);

        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        // only superadmin and workspace admin can update workspace
        const hasPermission = await this.workspaceService.hasPermission(
          currentUser.id,
          workspaceId,
          "workspace:update",
        );
        if (!hasPermission) {
          throw new UnauthorizedException(
            "You are not authorized to update this workspace",
          );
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
    },
  );

  //------------------------------------------------------------------
  // Fixed with new permission
  // delete workspace (only superadmin and workspace admin)
  // DELETE /workspace/:id
  //------------------------------------------------------------------

  public deleteWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        // Soft delete — sets deleted_at, only ADMIN can do this
        const workspaceId = parseInt(req.params.id as string, 10);

        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        // only superadmin and permission have access to delete workspace
        const hasPermission = await this.workspaceService.hasPermission(
          currentUser.id,
          workspaceId,
          "workspace:delete",
        );

        if (!hasPermission) {
          throw new UnauthorizedException(
            "You are not authorized to delete this workspace",
          );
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
    },
  );

  //--------------------------------------
  // invite a user to workspace
  // POST /workspace/:id/invite
  // Body: { email: string , roleId: number }
  // Auth middleware must run before this — req.user.id must exist
  // ------------------------------------------------------------------
  public inviteToWorkspace = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;

        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }
        const workspaceId = parseInt(req.params.id as string, 10);

        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        // only superadmin and workspace admin can invite to workspace
        const hasPermission = await this.workspaceService.hasPermission(
          currentUser.id,
          workspaceId,
          "workspace:member:invite",
        );
        if (!hasPermission) {
          throw new UnauthorizedException(
            "You are not authorized to invite someone to this workspace",
          );
        }

        const workspace = await this.workspaceService.inviteToWorkspace(
          workspaceId,
          req.body,
          currentUser.id,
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
    },
  );

  //------------------------------------------------------------------
  // get pending req of user who is logged in
  // GET /workspace/invitations/pending
  // ------------------------------------------------------------------

  public getPendingInvitations = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        const invitations =
          await this.workspaceService.getPendingInvitationsForUser(
            currentUser.id,
          );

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
    },
  );

  //--------------------------------------------------
  // GET//:id/invitations
  //-------------------------------------------------
  public getWorkspaceInvitations = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        const workspaceId = parseInt(req.params.id as string, 10);

        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        // only superadmin and permission have access to get workspace invitations
        const hasPermission = await this.workspaceService.hasPermission(
          currentUser.id,
          workspaceId,
          "workspace:member:invite",
        );

        if (!hasPermission) {
          throw new UnauthorizedException(
            "You are not authorized to get workspace invitations",
          );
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
    },
  );

  //--------------------------------------------
  // accept invitation
  // POST /workspace/invitations/:invitationId/accept
  //--------------------------------------------

  public acceptInvitation = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }

        const invitationId = parseInt(req.params.invitationId as string, 10);

        if (isNaN(invitationId)) {
          return next(new BadRequestException("Invalid invitation ID format"));
        }
        const workspace = await this.workspaceService.acceptInvitation(
          invitationId,
          currentUser.id,
          currentUser.email,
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
    },
  );

  //------------------------------------
  // decline invitation
  // POST /workspace/invitations/:invitationId/decline
  //------------------------------------

  public declineInvitation = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }

        const invitationId = parseInt(req.params.invitationId as string, 10);

        if (isNaN(invitationId)) {
          return next(new BadRequestException("Invalid invitation ID format"));
        }
        const workspace = await this.workspaceService.rejectInvitation(
          invitationId,
          currentUser.id,
          currentUser.email,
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
    },
  );

  //----------------------------------------
  // accept/decline project invitation
  //----------------------------------------

  public processProjectInvitation = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }

        const invitationId = parseInt(req.params.invitationId as string, 10);
        const action = req.params.action as string;

        if (isNaN(invitationId)) {
          return next(new BadRequestException("Invalid invitation ID format"));
        }
        const workspace = await this.workspaceService.processProjectInvitation(
          invitationId,
          currentUser.id,
          currentUser.email,
          action,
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
    },
  );

  // ----------------------------------
  // get role and permission
  // GET /workspace/roles
  //-------------------------------------
  public getRolePermissions = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }
        const workspaceId = parseInt(req.params.id as string, 10);
        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }

        const workspace =
          await this.workspaceService.getAllRolePermissions(workspaceId);

        generalResponse({
          req,
          res,
          data: workspace,
          message: "Role and permission fetched successfully",
          statusCode: 200,
        });
      } catch (error) {
        next(error);
      }
    },
  );

  // -------------------------------------
  // add role and permission
  // POST /workspace/roles
  // -------------------------------------
  public createRolePermissions = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }
        const body = req.body;

        const hasPermission = await this.workspaceService.hasPermission(
          currentUser.id,
          parseInt(req.params.id as string, 10),
          "workspace:role:create",
        );

        if (!hasPermission) {
          throw new UnauthorizedException(
            "You dont have permission to create role",
          );
        }

        const workspace_role =
          await this.workspaceService.createRolePermissions({
            workspace_id: parseInt(req.params.id as string, 10),
            ...body,
            userId: currentUser?.id,
          });

        generalResponse({
          req,
          res,
          data: workspace_role,
          message: "Role and permission added successfully",
          statusCode: 200,
        });
      } catch (error) {
        next(error);
      }
    },
  );

  // -------------------------------------
  // get workspace permissions
  // GET /workspace/:id/permissions
  // -------------------------------------
  public getWorkspacePermissions = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id || !currentUser.email) {
          throw new UnauthorizedException("Unauthorized");
        }
        const workspaceId = parseInt(req.params.id as string, 10);
        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }

        const permissions =
          await this.workspaceService.getWorkspacePermissions(workspaceId);

        generalResponse({
          req,
          res,
          data: permissions,
          message: "Permissions fetched successfully",
          statusCode: 200,
        });
      } catch (error) {
        next(error);
      }
    },
  );

  //------------------------------------------------------------
  // retive all project templates
  // GET /workspace/project/template
  //------------------------------------------------------------------
  public getProjectTemplateList = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        const projectTemplateList =
          await this.workspaceService.getProjectTemplateList();

        generalResponse({
          req,
          res,
          data: projectTemplateList,
          message: "Project template list fetched successfully",
          statusCode: 200,
        });
      } catch (error) {
        next(error);
      }
    },
  );

  //----------------------------------
  // GET workspace members
  // GET /workspace/:id/members
  //----------------------------------

  public getWorkspaceMembers = catchAsync(
    async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const currentUser = req.user as User | undefined;
        if (!currentUser?.id) {
          throw new UnauthorizedException("Unauthorized");
        }

        
        const workspaceId = parseInt(req.params.id as string, 10);

        if (isNaN(workspaceId)) {
          return next(new BadRequestException("Invalid workspace ID format"));
        }
        const isMember = await this.workspaceService.isMemberOfWorkspace(
          currentUser.id,
          workspaceId,
        );
        if (!isMember) {
          throw new UnauthorizedException(
            "You are not authorized to access this workspace",
          );
        }

        const page = parseInt(req.query.page as string, 10) || 1;
        const limit = parseInt(req.query.limit as string, 10) || 10;

        if (page < 1 || limit < 1) {
        return next(new BadRequestException("Invalid pagination parameters"));
      }
        const workspaceMembers =
          await this.workspaceService.getWorkspaceMembers(workspaceId , page, limit);
        generalResponse({
          req,
          res,
          data: workspaceMembers,
          message: "Workspace members fetched successfully",
          statusCode: 200,
        });
      } catch (error) {
        next(error);
      }
    },
  );
}
