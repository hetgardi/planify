import ProjectRepository from "../repository/project.repository";
import WorkspaceService from "../../workspace/service/workspace.service";

import {
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";

import { CreateProjectData, Project } from "../dto/project.dto";

export default class ProjectService {
    private projectRepo = new ProjectRepository();
    private workspaceService = new WorkspaceService();

    // ----------------------------------------
  // create project
  // ----------------------------------------
  async createProject(data: CreateProjectData): Promise<Project> {
    if (!data.workspace_id || !data.name || !data.user_id) {
      throw new BadRequestException("workspace_id, name, user_id required");
    }

    // 1. check workspace admin
    const isAdmin = await this.workspaceService.isWorkspaceAdmin(
      data.workspace_id,
      data.user_id,
    );

    if (!isAdmin) {
      throw new UnauthorizedException(
        "Only workspace admin can create project",
      );
    }

    // 2. duplicate check
    const existing = await this.projectRepo.findByName(
      data.workspace_id,
      data.name,
    );

    if (existing) {
      throw new ConflictException(
        `Project "${data.name}" already exists in this workspace`,
      );
    }



    const connection = await this.projectRepo.getConnection();
    
    try {
      await connection.beginTransaction();

      // 3. create project
      const project = await this.projectRepo.createProject(
        {
          workspace_id: data.workspace_id,
          user_id: data.user_id,
          name: data.name,
          description: data.description,
          template_type: data.template_type,
          visibility: data.visibility,
          start_date: data.start_date,
          end_date: data.end_date,
        },
        connection,
      );

      // 4. add creator as member
      //later on add the role column in project members also. also pass role here
      await this.projectRepo.addMember(
        {
          project_id: project.id,
          user_id: data.user_id,
          project_role: "ADMIN",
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
}