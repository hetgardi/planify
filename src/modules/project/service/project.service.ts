import ProjectRepository from "../repository/project.repository";
import WorkspaceService from "../../workspace/service/workspace.service";
import { SocketManager } from "../../../common/socket/socket.manager";

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  InternalServerException,
} from "../../../common/helpers/response/http-exception";

import {
  CreateProjectData,
  Project,
  UpdateProjectData,
} from "../dto/project.dto";
import { Role } from "../../auth/interfaces/auth.interface";
import TaskRepository from "../../tasks/repository/tasks.repository";

export default class ProjectService {
  private projectRepo = new ProjectRepository();
  private workspaceService = new WorkspaceService();
  private taskRepository = new TaskRepository();


  // ----------------------------------------
  // create project
  // ----------------------------------------
  async createProject(
    data: CreateProjectData,
    workspace_id: number,
    user_id: number,
  ): Promise<Project> {
    // console.log("from services", data);

    // * validation did in joi schema, so skipping here for now
    // if (
    //   !data.workspace_id ||
    //   !data.user_id ||
    //   !data.name ||
    //   !data.template_type_id ||
    //   !data.visibility_type_id
    // ) {
    //   throw new BadRequestException("Required fields are missing");
    // }

    const hasPermission = await this.workspaceService.hasPermission(
      user_id,
      workspace_id,
      "workspace:project:create",
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        "You don't have permission to create projects",
      );
    }

    // 2. duplicate check
    // const existing = await this.projectRepo.findByName(
    //   data.workspace_id,
    //   data.name,
    // );

    // console.log("existing", existing);

    // if (existing) {
    //   throw new ConflictException(
    //     `Project "${data.name}" already exists in this workspace`,
    //   );
    // }

    const connection = await this.projectRepo.getConnection();

    try {
      await connection.beginTransaction();

      // console.log("in transaction before getWorkspaceMemberRole");
      //get creator role id
      const creatorRoleId = await this.projectRepo.getWorkspaceMemberRole(
        workspace_id,
        user_id,
        connection,
      );
      console.log("role id is ", creatorRoleId);

      if (!creatorRoleId) {
        throw new ForbiddenException("User is not a workspace member");
      }

      // 3. create project
      const project = await this.projectRepo.createProject(
        data,
        workspace_id,
        user_id,
        connection,
      );

      // add creator as owner of the project
      // await this.projectRepo.addOwner(
      //   { project_id: project.id, workspace_id: workspace_id, user_id: user_id },
      //   connection,
      // );

      await connection.commit();

      return project;
    } catch (error) {
      await connection.rollback();
      throw new InternalServerException("Failed to create project");
    } finally {
      connection.release();
    }
  }
  // send invitation to user to join project
  async sendInvitationToProject(
    projectId: number,
    workspaceId: number,
    invitedById: number,
    email: string,
    role_id: number,
  ): Promise<void> {
    // Check if the invited by is a member of the project and has permission to add members
    const isProjectMember = await this.projectRepo.isProjectMember(
      projectId,
      invitedById,
    );

    // Check if the invited by user has permission to add members to the project
    // const hasPermission = await this.projectRepo.hasPermission(
    //   invitedById,
    //   projectId,
    //   "project.addMember",
    // );

    // whome to invite must be a member of the worksp

    if (!isProjectMember /* || !hasPermission */) {
      throw new ForbiddenException(
        "You don't have permission to invite members to this project",
      );
    }
    const user = await this.projectRepo.findUserByEmail(email);
    console.log("user is from email", user);

    if (!user) {
      throw new BadRequestException("User with this email does not exist");
    }
    const user_id = user.id;
    const isInvitedUserWorkspaceMember =
      await this.projectRepo.isUserWorkspaceMember(workspaceId, user_id);

    if (!isInvitedUserWorkspaceMember) {
      throw new ForbiddenException(
        "You can only invite users who are members of the workspace",
      );
    }
    // Check if the user to be added is already a member of the project
    const isAlreadyMember = await this.projectRepo.isProjectMember(
      projectId,
      user_id,
    );

    if (isAlreadyMember) {
      throw new ConflictException("User is already a member of this project");
    }

    // check if the user has already been invited to the project
    const isAlreadyInvited = await this.projectRepo.isUserAlreadyInvited(
      projectId,
      user_id,
    );

    if (isAlreadyInvited) {
      throw new ConflictException(
        "User has already been invited to this project",
      );
    }

    // Send invitation logic here (e.g., send email, create invitation record, etc.)
    await this.projectRepo.createProjectInvitation(
      projectId,
      invitedById,
      user_id,
      role_id,
    );

    // Send real-time notification to the invited user
    const project = await this.projectRepo.findById(projectId);
    SocketManager.sendNotification(user_id, "new_invitation", {
      message: `You have been invited to join the project: "${project.name}"`,
      projectId,
      invitedBy: invitedById,
    });
  }

  //--------------------------------------------------------------------------------
  async getProjectMembersForSelect(projectId: number): Promise<{ id: number; name: string; email: string; role: Role }[]> {
    const project = await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const members = await this.projectRepo.getProjectMembersForSelect(projectId);
    return members;
  }
  // add member to project(invite member to project)
  //--------------------------------------------------------

  async addMemberToProject(
    projectId: number,
    invitedById: number,
    user_id: number,
    role_id: number,
    status_id: number,
  ): Promise<void> {
    // Check if the invited by is a member of the project and has permission to add members
    // const isProjectMember = await this.projectRepo.isProjectMember(
    //   projectId,
    //   invitedById,
    // );

    // Check if the invited by user has permission to add members to the project
    // const hasPermission = await this.projectRepo.hasPermission(
    //   invitedById,
    //   projectId,
    //   "project.addMember",
    // );

    // if (!isProjectMember /* || !hasPermission */) {
    //   throw new ForbiddenException("You don't have permission to add members to this project");
    // }

    // Check if the user to be added is already a member of the project
    const isAlreadyMember = await this.projectRepo.isProjectMember(
      projectId,
      user_id,
    );

    if (isAlreadyMember) {
      throw new ConflictException("User is already a member of this project");
    }
    const connection = await this.projectRepo.getConnection();
    try {
      await connection.beginTransaction();
      // Add the user to the project with the specified role
      await this.projectRepo.addMemberToProject(
        projectId,
        invitedById,
        user_id,
        role_id,
        status_id,
        connection,
      );
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw new InternalServerException("Failed to add member to project");
    } finally {
      connection.release();
    }
  }

  // ----------------------------------------
  // get project by id
  // ----------------------------------------
  async getProjectById(projectId: number, userId: number): Promise<Project> {
    const project = await this.projectRepo.findById(projectId);
    // console.log('project ',project);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const isProjectMember = await this.projectRepo.isProjectMember(
      projectId,
      userId,
    );

    if (!isProjectMember) {
      throw new ForbiddenException("You are not a member of this project");
    }

    return project;
  }

  async getMyProjects(
    workspaceId: number,
    userId: number,
    page?: number,
    limit?: number,
    search?: string
  ): Promise<{ data: Project[], total: number, page: number, limit: number }> {
    return await this.projectRepo.getMyProjects(workspaceId, userId, page, limit, search);
  }

  async updateProject(
    projectId: number,
    userId: number,
    data: UpdateProjectData,
  ): Promise<Project> {
    const project = await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const hasPermission = await this.workspaceService.hasPermission(
      userId,
      project.workspace_id,
      "workspace:project:update",
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        "You don't have permission to update this project",
      );
    }

    return await this.projectRepo.updateProject(projectId, data);
  }

  async deleteProject(projectId: number, userId: number): Promise<void> {
    const project = await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const hasPermission = await this.workspaceService.hasPermission(
      userId,
      project.workspace_id,
      "workspace:project:delete",
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        "You don't have permission to delete this project",
      );
    }

    await this.projectRepo.deleteProject(projectId);
  }

  //------------------------------
  // get available roles
  //------------------------------
  async getAvailableRoles(
    projectId: number,
  ): Promise<{ id: number; name: string }[]> {
    const project = await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const roles = await this.projectRepo.getAvailableRoles(projectId);
    return roles;
  }

  //--------------------------
  // Create new role
  //---------------------------
  async createProjectRole(
    projectId: number,
    data: { name: string; permissions: string[] },
    user_id: number,
  ): Promise<any> {

    const projectmember = await this.taskRepository.isUserInvitedToProject(user_id, projectId);

    if (!projectmember) {
      throw new BadRequestException("Project not found,or you are not a member of this project");
    }

    const project = await this.projectRepo.findById(projectId);
    // add this later

    // const hasPermission = await this.workspaceService.hasPermission(
    //   userId,
    //   project.workspace_id,
    //   "workspace:role:create",
    // );

    // if (!hasPermission) {
    //   throw new ForbiddenException(
    //     "You don't have permission to create role in this project",
    //   );
    // }

    return await this.projectRepo.createProjectRole(
      project.workspace_id,
      projectId,
      data,
    );
  }

  //-------------------------
  // get pending invitation of project
  //-------------------------
  async getProjectInvitationStatus(
    projectId: number,
    workspaceId: number,
    user_id: number,
  ): Promise<Project[]> {

    const isProjectMember = await this.taskRepository.isUserInvitedToProject(
      user_id,
      projectId
    );

    if (!isProjectMember) {
      throw new ForbiddenException("You are not a member of this project");
    }
    return await this.projectRepo.getProjectInvitationStatus(
      projectId,
      workspaceId,
    );
  }

  //------------------------------------
  // get all pending project invitations
  //------------------------------------
  async getAllPendingProjectInvitations(userId: number): Promise<any[]> {
    return await this.projectRepo.getAllPendingProjectInvitations(userId);
  }

  //------------------------------------
  // accept project invitation
  //------------------------------------
  async acceptProjectInvitation(
    invitationId: number,
    userId: number,
  ): Promise<void> {
    const invitation =
      await this.projectRepo.getProjectInvitationById(invitationId);
    if (!invitation) {
      throw new BadRequestException("Invitation not found");
    }

    if (invitation.status_id !== 1) {
      throw new BadRequestException(
        "This invitation has already been processed",
      );
    }

    if (invitation.user_id !== userId) {
      throw new ForbiddenException("This invitation does not belong to you");
    }

    const isAlreadyMember = await this.projectRepo.isProjectMember(
      invitation.project_id,
      userId,
    );
    if (isAlreadyMember) {
      throw new ConflictException("User is already a member of this project");
    }

    const connection = await this.projectRepo.getConnection();
    try {
      await connection.beginTransaction();

      // update status to Accepted (2)
      await this.projectRepo.updateProjectInvitationStatus(
        invitationId,
        2,
        connection,
      );

      // add as member
      await this.projectRepo.addProjectMember(
        invitation.project_id,
        userId,
        invitation.role_id,
        connection,
      );

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  //------------------------------------
  // decline project invitation
  //------------------------------------
  async declineProjectInvitation(
    invitationId: number,
    userId: number,
  ): Promise<void> {
    const invitation =
      await this.projectRepo.getProjectInvitationById(invitationId);
    if (!invitation) {
      throw new BadRequestException("Invitation not found");
    }

    if (invitation.status_id !== 1) {
      throw new BadRequestException(
        "This invitation has already been processed",
      );
    }

    if (invitation.user_id !== userId) {
      throw new ForbiddenException("This invitation does not belong to you");
    }

    // update status to Declined (4)
    await this.projectRepo.updateProjectInvitationStatus(invitationId, 4);
  }

  //-----------------------------
  // get project members
  //-----------------------------
  async getProjectMembers(projectId: number, userId: number): Promise<any[]> {
    const project = await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException("Project not found");
    }

    const isProjectMember = await this.projectRepo.isProjectMember(
      projectId,
      userId,
    );

    if (!isProjectMember) {
      throw new ForbiddenException("You are not a member of this project");
    }

    return await this.projectRepo.getProjectMembers(projectId);
  }
}
