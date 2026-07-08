// Service layer — owns all business logic.
// It decides WHAT to do. The repository decides HOW to query.

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";
import WorkspaceRepository from "../repository/workspace.repository";
import {
  CreateWorkspaceBody,
  CreateWorkspaceData,
  UpdateWorkspaceData,
  User,
  UserRolePermissionWorkspace,
  Workspace,
  WorkspaceInvitation,
} from "../dto/workspace.dto";
import slugify from "slug";
import { SocketManager } from "../../../common/socket/socket.manager";
import { UserRepository } from "../../user/repository/user.repository";
import { WORKSPACE_ROLE_PERMISSIONS } from "../../../common/constants/workspace-permissions";
import { RowDataPacket } from "mysql2";
import ProjectRepository from "../../project/repository/project.repository";

const ROLE_RANK: Record<string, number> = {
  Owner: 3,
  Admin: 2,
  Member: 1,
  Viewer: 0,
};

export default class WorkspaceService {
  private workspaceRepo: WorkspaceRepository;
  private projectRepo: ProjectRepository;
  private userRepo: UserRepository;

  constructor() {
    this.workspaceRepo = new WorkspaceRepository();
    this.projectRepo = new ProjectRepository();
    this.userRepo = new UserRepository();
  }

  // ------------------------------------------------------------------
  // Create a workspace and immediately make the creator its Owner.
  // ------------------------------------------------------------------

  // async createWorkspace(data: CreateWorkspaceBody): Promise<Workspace> {
  //   const slug: string = slugify(data.name);
  //   const existing = await this.workspaceRepo.findBySlug(slug);
  //   if (existing) {
  //     throw new ConflictException(
  //       `Workspace name "${data.name}" is already taken. Please choose a different name.`,
  //     );
  //   }

  //   const connection = await this.workspaceRepo.getConnection();

  //   try {
  //     await connection.beginTransaction();

  //     // 1. create workspace
  //     const workspace = await this.workspaceRepo.create(
  //       {
  //         user_id: data.user_id,
  //         name: data.name,
  //         slug: slug,
  //         plan_id: data.plan_id || 1,
  //         description: data.description,
  //       },
  //       connection,
  //     );

  //     // 2. get scope id
  //     const scopeId: number = (await this.workspaceRepo.getScopeIdByName(
  //       "WORKSPACE",
  //       connection,
  //     )) as number;

  //     // 3. insert default roles for workspace admin member viewer
  //     const defaultRoles = ["Owner", "Admin", "Member", "Viewer"];
  //     const roleIds: { [key: string]: number } = {};

  //     const ROLE_PERMISSIONS_MATRIX: Record<string, string[]> = {

  //       Owner: [
  //         "workspace.update",
  //         "workspace.delete",
  //         "workspace.invite",
  //         "workspace.member.kick",
  //         "workspace.role.manage",
  //         "project.create",
  //         "project.update",
  //         "project.delete",
  //         "project.member.add",
  //         "task.create",
  //         "task.update",
  //         "task.delete",
  //         "task.assign",
  //       ],
  //       Admin: [
  //         "workspace.update",
  //         "workspace.invite",
  //         "workspace.member.kick",
  //         "project.create",
  //         "project.update",
  //         "project.delete",
  //         "project.member.add",
  //         "task.create",
  //         "task.update",
  //         "task.delete",
  //         "task.assign",
  //       ],
  //       Member: [
  //         "project.create",
  //         "project.update",
  //         "project.member.add",
  //         "task.create",
  //         "task.update",
  //         "task.assign",
  //       ],
  //       Viewer: [],
  //     };

  //     // insert roles in roles table
  //     for (const role of defaultRoles) {
  //       const roleId = await this.workspaceRepo.insertRole(
  //         {
  //           workspaceId: workspace.id,
  //           name: role,
  //           scopeId: scopeId,
  //         },
  //         connection,
  //       );
  //       roleIds[role] = roleId;
  //     }

  //     // insert permissions in role_permissions table for owner role
  //     const allPerms = await this.workspaceRepo.getAllPermissions();
  //     const rolePermissions: [number, number][] = allPerms.map((perm) => [
  //       roleIds["Owner"],
  //       perm.id,
  //     ]);

  //     // insert permissions in role_permissions table for owner role
  //     await this.workspaceRepo.insertRolePermissions(
  //       rolePermissions,
  //       connection,
  //     );

  //     // insert workspace member for owner
  //     await this.workspaceRepo.addMember(
  //       {
  //         workspace_id: workspace.id,
  //         user_id: data.user_id,
  //         role_id: roleIds["Owner"],
  //       },
  //       connection,
  //     );

  //     await connection.commit();

  //     return workspace;
  //   } catch (error) {
  //     await connection.rollback();
  //     if (
  //       (error as { code: string; message: string }).code === "ER_DUP_ENTRY" &&
  //       (error as { code: string; message: string }).message.includes("slug")
  //     ) {
  //       throw new ConflictException("Workspace with this name already exists");
  //     }
  //     throw error;
  //   } finally {
  //     connection.release();
  //   }
  // }

  async createWorkspace(data: CreateWorkspaceBody): Promise<Workspace> {
    const slug = slugify(data.name);
    const existing = await this.workspaceRepo.findBySlug(slug);

    if (existing) {
      throw new ConflictException(
        `Workspace name ${data.name} is already taken. Please choose a different name.`,
      );
    }

    // Get a single connection from the pool
    const connection = await this.workspaceRepo.getConnection();

    try {
      await connection.beginTransaction();

      // 1. Create workspace
      const workspace = await this.workspaceRepo.create(
        {
          user_id: data.user_id,
          name: data.name,
          slug,
          plan_id: data.plan_id ?? 1,
          description: data.description,
        },
        connection,
      );
      // 1. Gather all unique permission names from your configuration object
      const allConfigPermissions = Array.from(
        new Set(Object.values(WORKSPACE_ROLE_PERMISSIONS).flat()),
      );

      // 2. Fetch only the permissions that already exist in the database
      const existingPermRows = await this.workspaceRepo.checkPermissions(
        allConfigPermissions,
        connection,
      );
      const existingPermNames = existingPermRows.map((row) => row.name);

      // 3. Filter out the ones that don't exist yet
      const missingPermissions = allConfigPermissions.filter(
        (perm) => !existingPermNames.includes(perm),
      );

      // 4. If there are missing permissions, insert them in a single bulk operation
      if (missingPermissions.length > 0) {
        await this.workspaceRepo.insertDefaultPermission(
          missingPermissions,
          connection,
        );
      }

      // 5. Now you can safely loop through your roles! Everything is guaranteed to exist.
      const defaultRoles = ["Owner", "Admin", "Member", "Viewer"] as const;
      let ownerRoleId: number | null = null;

      for (const roleName of defaultRoles) {
        const role = await this.workspaceRepo.createRolePermissionsWorkspace(
          {
            workspace_id: workspace.id,
            name: roleName,
            is_system: true,
            permission: WORKSPACE_ROLE_PERMISSIONS[roleName],
            userId: data.user_id,
          },
          connection,
        );

        if (roleName === "Owner") ownerRoleId = role.id;
      }
      console.log(ownerRoleId, "ownerRoleId");

      if (!ownerRoleId) {
        throw new Error("Owner role creation failed");
      }

      // 3. Add creator as Owner member
      await this.workspaceRepo.addMember(
        {
          workspace_id: workspace.id,
          user_id: data.user_id,
          role_id: ownerRoleId,
        },
        connection,
      );

      // COMMIT Everything safely at the very end
      await connection.commit();
      return workspace;
    } catch (error) {
      // If ANY step above fails, everything safely rolls back
      await connection.rollback();

      const err = error as { code?: string; message?: string };
      if (err.code === "ER_DUP_ENTRY") {
        throw new ConflictException("Workspace with this name already exists");
      }
      throw error;
    } finally {
      // Always return connection back to the connection pool
      connection.release();
    }
  }

  // ------------------------------------------------------------------
  // get all workspaces
  // ------------------------------------------------------------------
  async getAllWorkspace(): Promise<Workspace[]> {
    try {
      const workspace = await this.workspaceRepo.findAll();
      return workspace;
    } catch (error) {
      throw error;
    }
  }

  async isPlatformSuperAdmin(userId: number): Promise<boolean> {
    const user = await this.userRepo.findById(userId);
    return user?.role === 1;
  }

  //----------------------------------------
  // check user is member of workspace or not
  //----------------------------------------
  async isMemberOfWorkspace(
    userId: number,
    workspaceId: number,
  ): Promise<boolean> {
    try {
      const member = await this.workspaceRepo.findWorkspaceByUserId(userId);
      // console.log(member);
      if (member.filter((member) => member.id === workspaceId).length > 0) {
        return true;
      }
      return false;
    } catch (error) {
      throw error;
    }
  }

  //----------------------------------------
  // get workspace by user id
  //----------------------------------------
  async getWorkspaceByUserId(id: number): Promise<Workspace[]> {
    try {
      const workspace = await this.workspaceRepo.findWorkspaceByUserId(id);
      if (!workspace) {
        throw new NotFoundException(`No workspace found with user id ${id}`);
      }
      return workspace;
    } catch (error) {
      throw error;
    }
  }

  // ------------------------------------------------------------------
  // get workspace by id
  // ------------------------------------------------------------------
  async getWorkspaceById(id: number): Promise<Workspace> {
    try {
      const workspace = await this.workspaceRepo.findById(id);
      if (!workspace) {
        throw new NotFoundException(`Workspace not found with id ${id}`);
      }
      return workspace;
    } catch (error) {
      throw error;
    }
  }

  // ------------------------------------------------------------------
  // update workspace
  // ------------------------------------------------------------------
  async updateWorkspace(
    id: number,
    data: Partial<CreateWorkspaceData>,
  ): Promise<Workspace> {
    try {
      const slug: string = slugify(data.name as string);
      const existingSlug = await this.workspaceRepo.findById(id);
      if (existingSlug?.slug !== slug) {
        const existing = await this.workspaceRepo.findBySlug(slug);
        console.log(existing, slug, "plpay");

        if (existing) {
          throw new ConflictException(
            `Workspace name "${data.name}" is already taken. Please choose a different name.`,
          );
        }
      }

      const updatePayload: UpdateWorkspaceData = {
        name: data.name,
        slug: slug,
        plan_id: data.plan_id as number,
        description: data.description as string,
      };

      const workspace = await this.workspaceRepo.update(id, updatePayload);
      if (!workspace) {
        throw new NotFoundException(`Workspace not found with id ${id}`);
      }
      return workspace;
    } catch (error) {
      throw error;
    }
  }

  //----------------------------------
  // delete workspace
  //----------------------------------
  async deleteWorkspace(id: number): Promise<Workspace | null> {
    try {
      const workspace = await this.workspaceRepo.findById(id);
      if (!workspace) {
        throw new NotFoundException(`Workspace not found with id ${id}`);
      }
      const deletedWorkspace = await this.workspaceRepo.update(id, {
        name: workspace.name,
        slug: workspace.slug,
        plan_id: workspace.plan_id,
        description: workspace.description,
        deleted_at: new Date(),
      });
      return deletedWorkspace;
    } catch (error) {
      throw error;
    }
  }

  //-----------------------
  //invite user to workspace
  //-----------------------
  async inviteToWorkspace(
    workspaceId: number,
    data: { email: string; role_id: number },
    invited_by: number,
  ): Promise<WorkspaceInvitation> {
    try {
      const workspace = await this.workspaceRepo.findById(workspaceId);
      if (!workspace) {
        throw new NotFoundException(
          `Workspace not found with id ${workspaceId}`,
        );
      }

      const targetRole = await this.workspaceRepo.findWorkspaceRoleById(
        workspaceId,
        data.role_id,
      );

      if (!targetRole) {
        throw new BadRequestException("Invalid workspace role");
      }

      if (targetRole.name === "Owner") {
        throw new ForbiddenException(
          "Owner role cannot be assigned through invitation",
        );
      }

      const workspaceMember =
        await this.workspaceRepo.findWorkspaceMemberByEmail(
          workspaceId,
          data.email,
        );

      if (workspaceMember) {
        throw new ConflictException(`User already a member of workspace`);
      }

      const inviteRequests = await this.workspaceRepo.findWorkspaceRequest(
        workspaceId,
        data.email,
        data.role_id,
      );

      if (inviteRequests.length > 0) {
        throw new ConflictException(`User already invited to this workspace`);
      }

      const invitedWorkspace = await this.workspaceRepo.inviteToWorkspace(
        workspaceId,
        data.email,
        data.role_id,
        invited_by,
      );

      const targetUser = await this.workspaceRepo.findUserByEmail(data.email);

      if (targetUser && targetUser.id) {
        SocketManager.sendNotification(targetUser.id, "new_invitation", {
          message: `You have been invited to join the workspace: "${workspace.name}"`,
          invitationId: invitedWorkspace.id,
          workspaceId: invitedWorkspace.workspace_id,
          invitedBy: invitedWorkspace.invited_by,
        });
      }

      return invitedWorkspace;
    } catch (error) {
      throw error;
    }
  }

  //--------------------------------
  //get pending invitations of logged in user
  //--------------------------------
  async getPendingInvitationsForUser(
    userId: number,
  ): Promise<WorkspaceInvitation[]> {
    try {
      const pendingInvitations =
        await this.workspaceRepo.getPendingInvitations(userId);
      return pendingInvitations || [];
    } catch (error) {
      throw error;
    }
  }

  //------------------------------------------------
  // get all invitation of workspace
  //--------------------------------------------
  async getWorkspaceInvitations(
    workspaceId: number,
  ): Promise<WorkspaceInvitation[]> {
    try {
      const invitations =
        await this.workspaceRepo.getWorkspaceInvitations(workspaceId);
      return invitations || [];
    } catch (error) {
      throw error;
    }
  }

  //------------------------------------------------------------
  // Accept invitation: Adds user to workspace_members and updates invitation status
  //------------------------------------------------------------
  async acceptInvitation(
    invitationId: number,
    userId: number,
    userEmail: string,
  ): Promise<WorkspaceInvitation> {
    try {
      const invitation =
        await this.workspaceRepo.getInvitationById(invitationId);
      if (!invitation) {
        throw new NotFoundException(
          `Invitation not found with id ${invitationId}`,
        );
      }

      if (invitation.status_id !== 1) {
        throw new BadRequestException(
          `This invitation has already been processed.`,
        );
      }

      if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
        throw new ForbiddenException("This invitation does not belong to you");
      }

      const workspace = await this.workspaceRepo.findById(
        invitation.workspace_id,
      );
      if (!workspace) {
        throw new NotFoundException(
          `Workspace not found with id ${invitation.workspace_id}`,
        );
      }

      const existingMember = await this.workspaceRepo.findWorkspaceMember(
        invitation.workspace_id,
        userId,
      );
      if (existingMember) {
        throw new ConflictException(
          `User is already a member of workspace with id ${invitation.workspace_id}`,
        );
      }
      const connection = await this.workspaceRepo.getConnection();

      const status_id =
        await this.workspaceRepo.findStatusIdByStatusName("Accepted");

      if (!status_id) {
        throw new Error("Invalid status id");
      }

      try {
        await connection.beginTransaction();

        const acceptedInvitation = await this.workspaceRepo.acceptInvitation(
          invitationId,
          status_id,
          connection,
        );

        await this.workspaceRepo.addMember(
          {
            workspace_id: invitation.workspace_id,
            user_id: userId,
            role_id: invitation.role_id,
          },
          connection,
        );

        await connection.commit();
        return acceptedInvitation;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      throw error;
    }
  }

  //------------------------------------------------------------
  // reject invitation
  //------------------------------------------------------------
  async rejectInvitation(
    invitationId: number,
    userId: number,
    userEmail: string,
  ): Promise<WorkspaceInvitation> {
    try {
      const invitation =
        await this.workspaceRepo.getInvitationById(invitationId);
      if (!invitation) {
        throw new NotFoundException(
          `Invitation not found with id ${invitationId}`,
        );
      }

      if (invitation.status_id !== 1) {
        throw new BadRequestException(
          `This invitation has already been processed.`,
        );
      }

      if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
        throw new ForbiddenException("This invitation does not belong to you");
      }

      const workspace = await this.workspaceRepo.findById(
        invitation.workspace_id,
      );
      if (!workspace) {
        throw new NotFoundException(
          `Workspace not found with id ${invitation.workspace_id}`,
        );
      }

      const existingMember = await this.workspaceRepo.findWorkspaceMember(
        invitation.workspace_id,
        userId,
      );
      if (existingMember) {
        throw new ConflictException(
          `User is already a member of workspace with id ${invitation.workspace_id}`,
        );
      }

      const status_id =
        await this.workspaceRepo.findStatusIdByStatusName("Declined");
      if (!status_id) {
        throw new Error("Invalid status id");
      }
      const connection = await this.workspaceRepo.getConnection();
      try {
        await connection.beginTransaction();

        const rejectedInvitation = await this.workspaceRepo.rejectInvitation(
          invitationId,
          status_id,
          connection,
        );

        await connection.commit();
        return rejectedInvitation;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      throw error;
    }
  }

  //--------------------------------------------
  // process project invitation
  //--------------------------------------------
  async processProjectInvitation(
    invitationId: number,
    userId: number,
    userEmail: string,
    action: string,
  ): Promise<WorkspaceInvitation> {
    try {
      const invitation =
        await this.projectRepo.getProjectInvitationById(invitationId);
      if (!invitation) {
        throw new NotFoundException(
          `Invitation not found with id ${invitationId}`,
        );
      }

      if (invitation.status_id !== 1) {
        throw new BadRequestException(
          `This invitation has already been processed.`,
        );
      }

      // if (invitation.email.toLowerCase() !== userEmail.toLowerCase()) {
      //   throw new ForbiddenException("This invitation does not belong to you");
      // }

      const project = await this.projectRepo.findById(invitation.project_id);
      if (!project) {
        throw new NotFoundException(
          `Project not found with id ${invitation.project_id}`,
        );
      }

      const existingMember = await this.projectRepo.findProjectMember(
        invitation.project_id,
        userId,
      );

      if (existingMember) {
        throw new ConflictException(
          `User is already a member of project with id ${invitation.project_id}`,
        );
      }

      const status_id =
        action === "accept"
          ? await this.workspaceRepo.findStatusIdByStatusName("Accepted")
          : await this.workspaceRepo.findStatusIdByStatusName("Declined");
      if (!status_id) {
        throw new Error("Invalid status id");
      }

      const connection = await this.projectRepo.getConnection();
      try {
        await connection.beginTransaction();

        const processedInvitation =
          await this.projectRepo.updateProjectInvitationStatus(
            invitationId,
            status_id,
            connection,
          );

        // add member if action is accept
        if (action === "accept") {
          await this.projectRepo.addProjectMember(
            invitation.project_id,
            userId,
            invitation.role_id,
            connection,
          );
        }

        await connection.commit();
        return processedInvitation;
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      throw error;
    }
  }

  //-----------------------------------------
  // has permission
  //-----------------------------------------
  async hasPermission(
    userId: number,
    workspaceId: number,
    permission: string,
  ): Promise<boolean> {
    //* due to role is not directly linked with user we have to get permission of user by workspace and role and then check if permission exist or not
    // if (await this.isPlatformSuperAdmin(userId)) {
    //   return true;
    // }

    const workspacePerms = await this.getUserWorkspaceRolePermissions(
      userId,
      workspaceId,
    );

    if (!workspacePerms) {
      throw new UnauthorizedException("Unauthorized");
    }

    const permissions = workspacePerms.map((p) => p.permission_name);
    if (permissions.includes(permission)) return true;

    return false;
  }

  //--------------------------------
  // get user role permissions workspace
  //--------------------------------
  async getUserWorkspaceRolePermissions(
    userId: number,
    workspaceId: number,
  ): Promise<RowDataPacket[]> {
    try {
      const rolePermission =
        await this.workspaceRepo.getUserWorkspaceRolePermissions(
          userId,
          workspaceId,
        );
      return rolePermission;
    } catch (error) {
      throw error;
    }
  }

  //--------------------------------
  // get all role and permission
  //--------------------------------

  async getAllRolePermissions(id: number): Promise<
    {
      id: number;
      workspace_id: number;
      name: string;
      // permission_name: string;
    }[]
  > {
    try {
      const rolePermission =
        await this.workspaceRepo.getAllWorkspaceRolePermissions(id);
      return rolePermission;
    } catch (error) {
      throw error;
    }
  }

  //----------------------------------------
  // create role with permission
  //-----------------------------------
  async createRolePermissions(data: {
    workspace_id: number;
    name: string;
    permission: string[];
    userId: number;
  }) {
    try {
      const workspaceRole = await this.workspaceRepo.getWorkspaceRoleByName(
        data.workspace_id,
        data.name,
      );

      if (workspaceRole) {
        throw new BadRequestException(
          `Role with name ${data.name} already exists in workspace`,
        );
      }

      const rolePermission =
        await this.workspaceRepo.createRolePermissionsWorkspace({
          workspace_id: data.workspace_id,
          name: data.name,
          permission: data.permission,
          userId: data.userId,
        });
      return rolePermission;
    } catch (error) {
      throw error;
    }
  }

  async getWorkspacePermissions(
    workspaceId: number,
  ): Promise<{ permission: string }[]> {
    try {
      const permission =
        await this.workspaceRepo.getWorkspacePermissions(workspaceId);
      return permission;
    } catch (error) {
      throw error;
    }
  }

  async getProjectTemplateList(): Promise<
    {
      id: number;
      name: string;
      description: string;
    }[]
  > {
    try {
      const projectTemplateList =
        await this.workspaceRepo.getProjectTemplateList();
      return projectTemplateList;
    } catch (error) {
      throw error;
    }
  }

  //get workspace members
  async getWorkspaceMembers(
    workspaceId: number,
    page: number,
    limit: number,
  ): Promise<{
    members: RowDataPacket[];
    hasMore: boolean;
  }> {
    try {
      const workspaceMembers =
        await this.workspaceRepo.getWorkspaceMembers(workspaceId, page, limit);
      return workspaceMembers;
    } catch (error) {
      throw error;
    }
  }
}
