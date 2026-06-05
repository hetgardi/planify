// Service layer — owns all business logic.
// It decides WHAT to do. The repository decides HOW to query.

import { ConflictException } from "../../../common/helpers/response/http-exception";
import WorkspaceRepository from "../repository/workspace.repository";
import { CreateWorkspaceData, Workspace } from "../dto/workspace.dto";
import slugify from "slug";

export default class WorkspaceService {
  private workspaceRepo: WorkspaceRepository;

  constructor() {
    this.workspaceRepo = new WorkspaceRepository();
  }

  // ------------------------------------------------------------------
  // Create a workspace and immediately make the creator its ADMIN.
  //
  // These two DB writes MUST succeed or fail together — that's why we
  // use a transaction. Without it, you could end up with a workspace
  // that has no admin if the second insert crashes.
  // ------------------------------------------------------------------
  async createWorkspace(data: CreateWorkspaceData): Promise<Workspace> {
    // 1. Generate slug from workspace name
    //    "My Cool Team" → "my-cool-team"
    const slug: string = slugify(data.name);

    // 2. Make sure no other workspace already has this slug
    const existing = await this.workspaceRepo.findBySlug(slug);
    if (existing) {
      throw new ConflictException(
        `Workspace name "${data.name}" is already taken. Please choose a different name.`,
      );
    }

    // 3. Get a connection from the pool so we can open a transaction.
    const connection = await this.workspaceRepo.getConnection();

    try {
      await connection.beginTransaction();

      // 4. Insert the workspace row
      const workspace = await this.workspaceRepo.create(
        { name: data.name, slug, plan: "FREE" },
        connection,
      );

      // 5. Insert the creator as ADMIN member of that workspace.
      //    This is how tenancy starts — user_id is now linked to
      //    workspace_id via workspace_members.
      await this.workspaceRepo.addMember(
        {
          workspace_id: workspace.id,
          user_id: data.user_id,
          role: "ADMIN",
        },
        connection,
      );

      await connection.commit();

      return workspace;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
