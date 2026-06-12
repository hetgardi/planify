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
  Workspace,
  WorkspaceInvitation,
} from "../dto/workspace.dto";
import slugify from "slug";
import { SocketManager } from "../../../common/socket/socket.manager";
import { UserRepository } from "../../user/repository/user.repository";

const WORKSPACE_ACTION_ROLES: Record<string, string[]> = {
  "workspace.update": ["Owner", "Admin"],
  "workspace.delete": ["Owner", "Admin"],
  "workspace.invite": ["Owner", "Admin"],
  "workspace.view": ["Owner", "Admin", "Member", "Viewer"],
  "project.create": ["Owner", "Admin", "Member"],
};

const ROLE_RANK: Record<string, number> = {
  Owner: 3,
  Admin: 2,
  Member: 1,
  Viewer: 0,
};

export default class WorkspaceService {
  private workspaceRepo: WorkspaceRepository;
  private userRepo: UserRepository;

  constructor() {
    this.workspaceRepo = new WorkspaceRepository();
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
    const slug: string = slugify(data.name);
    const existing = await this.workspaceRepo.findBySlug(slug);
    if (existing) {
      throw new ConflictException(
        `Workspace name "${data.name}" is already taken. Please choose a different name.`,
      );
    }

    const connection = await this.workspaceRepo.getConnection();

    try {
      await connection.beginTransaction();

      const workspace = await this.workspaceRepo.create(
        {
          user_id: data.user_id,
          name: data.name,
          slug: slug,
          plan_id: data.plan_id || 1,
          description: data.description,
        },
        connection,
      );

      const scopeId = (await this.workspaceRepo.getScopeIdByName(
        "WORKSPACE",
        connection,
      )) as number;

      const dbPermissions =
        await this.workspaceRepo.getPermissionsWithKeys(connection);

      const permKeyToIdMap = new Map<string, number>(
        dbPermissions.map((p) => [p.key, p.id]),
      );

      const ROLE_PERMISSIONS_MATRIX: Record<string, string[]> = {
        Owner: [
          "workspace.update",
          "workspace.delete",
          "workspace.invite",
          "workspace.member.kick",
          "workspace.role.manage",
          "project.create",
          "project.update",
          "project.delete",
          "project.member.add",
          "task.create",
          "task.update",
          "task.delete",
          "task.assign",
        ],
        Admin: [
          "workspace.update",
          "workspace.invite",
          "workspace.member.kick",
          "project.create",
          "project.update",
          "project.delete",
          "project.member.add",
          "task.create",
          "task.update",
          "task.delete",
          "task.assign",
        ],
        Member: [
          "project.create",
          "project.update",
          "project.member.add",
          "task.create",
          "task.update",
          "task.assign",
        ],
        Viewer: [],
      };
      const defaultRoles = Object.keys(ROLE_PERMISSIONS_MATRIX); // ['Owner', 'Admin', 'Member', 'Viewer']
      const roleIds: { [key: string]: number } = {};

      for (const roleName of defaultRoles) {
        const roleId = await this.workspaceRepo.insertRole(
          {
            workspaceId: workspace.id,
            name: roleName,
            scopeId: scopeId,
          },
          connection,
        );
        roleIds[roleName] = roleId;
      }

      const bulkRolePermissions: [number, number][] = [];

      for (const [roleName, permissionKeys] of Object.entries(
        ROLE_PERMISSIONS_MATRIX,
      )) {
        const dbRoleId = roleIds[roleName];

        for (const key of permissionKeys) {
          const dbPermissionId = permKeyToIdMap.get(key);

          if (dbPermissionId) {
            bulkRolePermissions.push([dbRoleId, dbPermissionId]);
          }
        }
      }

      if (bulkRolePermissions.length > 0) {
        await this.workspaceRepo.insertRolePermissions(
          bulkRolePermissions,
          connection,
        );
      }

      await this.workspaceRepo.addMember(
        {
          workspace_id: workspace.id,
          user_id: data.user_id,
          role_id: roleIds["Owner"],
        },
        connection,
      );

      await connection.commit();
      return workspace;
    } catch (error) {
      await connection.rollback();
      if (
        (error as { code: string; message: string }).code === "ER_DUP_ENTRY" &&
        (error as { code: string; message: string }).message.includes("slug")
      ) {
        throw new ConflictException("Workspace with this name already exists");
      }
      throw error;
    } finally {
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
    return user?.role === "SUPERADMIN";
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
        throw new NotFoundException(`Workspace not found with id ${id}`);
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

      const inviterRole = await this.workspaceRepo.findWorkspaceMemberRoleName(
        workspaceId,
        invited_by,
      );
      if (!inviterRole) {
        throw new UnauthorizedException(
          "You are not a member of this workspace",
        );
      }

      if (!WORKSPACE_ACTION_ROLES["workspace.invite"].includes(inviterRole)) {
        throw new ForbiddenException("You are not allowed to invite members");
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

      if ((ROLE_RANK[inviterRole] ?? -1) < (ROLE_RANK[targetRole.name] ?? -1)) {
        throw new ForbiddenException(
          "You cannot invite a user to a higher role",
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

      try {
        await connection.beginTransaction();

        const acceptedInvitation = await this.workspaceRepo.acceptInvitation(
          invitationId,
          2,
          connection,
        );

        await this.workspaceRepo.addMember(
          {
            workspace_id: invitation.workspace_id,
            user_id: userId,
            role_id: invitation.role_id || 2,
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

      const connection = await this.workspaceRepo.getConnection();
      try {
        await connection.beginTransaction();

        const rejectedInvitation = await this.workspaceRepo.rejectInvitation(
          invitationId,
          4,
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

  //-----------------------------------------
  // has permission
  //-----------------------------------------
  async hasPermission(
    userId: number,
    workspaceId: number,
    permission: string,
    projectId?: number, // optional — only passed for project-level operations
  ): Promise<boolean> {
    if (await this.isPlatformSuperAdmin(userId)) {
      return true;
    }

    const workspaceRole = await this.workspaceRepo.findWorkspaceMemberRoleName(
      workspaceId,
      userId,
    );
    if (
      workspaceRole &&
      WORKSPACE_ACTION_ROLES[permission]?.includes(workspaceRole)
    ) {
      return true;
    }

    // always check workspace permissions
    const workspacePerms = await this.workspaceRepo.getWorkspacePermissions(
      userId,
      workspaceId,
    );
    if (workspacePerms.includes(permission)) return true;

    // if projectId provided, also check project-level permissions
    if (projectId) {
      const projectPerms = await this.workspaceRepo.getProjectPermissions(
        userId,
        projectId,
      );
      if (projectPerms.includes(permission)) return true;
    }

    return false;
  }
}
