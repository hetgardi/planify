import ProjectRepository from "../repository/project.repository";
import WorkspaceService from "../../workspace/service/workspace.service";

import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";

import { CreateProjectData, Project, UpdateProjectData } from "../dto/project.dto";

export default class ProjectService {
  private projectRepo = new ProjectRepository();
  private workspaceService = new WorkspaceService();

  // ----------------------------------------
  // create project
  // ----------------------------------------
  async createProject(data: CreateProjectData): Promise<Project> {
    console.log("from services",data)

    if (
      !data.workspace_id ||
      !data.user_id ||
      !data.name ||
      !data.template_type_id ||
      !data.visibility_type_id
    ) {
      throw new BadRequestException(
        "Required fields are missing",
      );
    }

    const hasPermission =
      await this.workspaceService.hasPermission(
        data.user_id,
        data.workspace_id,
        "project.create",
      );

    if (!hasPermission) {
      throw new UnauthorizedException(
        "You don't have permission to create projects",
      );
    }

    // 2. duplicate check
    const existing = await this.projectRepo.findByName(
      data.workspace_id,
      data.name,
    );

    console.log("existing",existing)

    if (existing) {
      throw new ConflictException(
        `Project "${data.name}" already exists in this workspace`,
      );
    }



    const connection = await this.projectRepo.getConnection();

    try {
      await connection.beginTransaction();

      console.log("in transaction before getWorkspaceMemberRole");
      //get creator role id
      const creatorRoleId =
        await this.projectRepo.getWorkspaceMemberRole(
          data.workspace_id,
          data.user_id,
          connection,
        );

      if (!creatorRoleId) {
        throw new UnauthorizedException(
          "User is not a workspace member",
        );
      }

      // 3. create project
      const project = await this.projectRepo.createProject(
        data,
        connection,
      );

      // 4. add creator as member

      await this.projectRepo.addMember(
        {
          project_id: project.id,
          user_id: data.user_id,
          role_id: creatorRoleId,
        },
        connection
      );

      await connection.commit();

      return project;

    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }



  // ----------------------------------------
  // get project by id
  // ----------------------------------------
  async getProjectById(
    projectId: number,
    userId: number,
  ): Promise<Project> {

    const project =
      await this.projectRepo.findById(projectId);

    if (!project) {
      throw new BadRequestException(
        "Project not found",
      );
    }

    const isProjectMember =
      await this.projectRepo.isProjectMember(
        projectId,
        userId,
      );

    if (!isProjectMember) {
      throw new UnauthorizedException(
        "You are not a member of this project",
      );
    }

    return project;
  }



  // ----------------------------------------
  // get my projects
  // ----------------------------------------
  async getMyProjects(
      workspaceId: number,
      userId: number,
  ): Promise<Project[]> {

      return await this.projectRepo.getMyProjects(
          workspaceId,
          userId,
      );
  }

  // ----------------------------------------
// update project
// ----------------------------------------
async updateProject(
    projectId: number,
    userId: number,
    data: UpdateProjectData,
): Promise<Project> {

    const project = await this.projectRepo.findById(
        projectId,
    );

    if (!project) {
        throw new BadRequestException(
            "Project not found",
        );
    }

    const hasPermission =
        await this.workspaceService.hasPermission(
            userId,
            project.workspace_id,
            "project.update",
            project.id,
        );

    if (!hasPermission) {
        throw new UnauthorizedException(
            "You don't have permission to update this project",
        );
    }

    return await this.projectRepo.updateProject(
        projectId,
        data,
    );
}




// ----------------------------------------
// delete project
// ----------------------------------------
async deleteProject(
    projectId: number,
    userId: number,
): Promise<void> {

    const project = await this.projectRepo.findById(
        projectId,
    );

    if (!project) {
        throw new BadRequestException(
            "Project not found",
        );
    }

    const hasPermission =
        await this.workspaceService.hasPermission(
            userId,
            project.workspace_id,
            "project.delete",
            project.id,
        );

    if (!hasPermission) {
        throw new UnauthorizedException(
            "You don't have permission to delete this project",
        );
    }

    await this.projectRepo.deleteProject(
        projectId,
    );
}
}