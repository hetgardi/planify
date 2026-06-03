// service for workspace

import { ConflictException } from "../../../common/helpers/response/http-exception";
import WorkspaceRepository from "../repository/workspace.repository";
import { CreateWorkspaceData } from "../dto/workspace.dto";

export default class WorkspaceService {
  private workspaceRepo: WorkspaceRepository;

  constructor() {
    this.workspaceRepo = new WorkspaceRepository();
  }

  async createWorkspace(data: CreateWorkspaceData) {
    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-");
    const existing = await this.workspaceRepo.findBySlug(slug);

    if (existing) {
      throw new ConflictException("Workspace slug already exists");
    }

    return await this.workspaceRepo.create({
      user_id: data.user_id,
      name: data.name,
      slug,
      plan: "FREE",
    });
  }
}
