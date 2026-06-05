import connectionPool from "../../../database/mysql/client";
import { QueryResult, ResultSetHeader } from "mysql2";
import {
  CreateWorkspaceData,
  FindBySlugData,
  //   Workspace,
} from "../dto/workspace.dto";
import { RowDataPacket } from "mysql2";

export default class WorkspaceRepository {
  pool: typeof connectionPool;
  constructor() {
    this.pool = connectionPool;
  }

  // create workspace
  async create(data: CreateWorkspaceData) {
    try {
      const query = `INSERT INTO workspaces (user_id, name, slug, plan) VALUES (?, ?, ?, ?)`;
      const [result] = await this.pool.query<ResultSetHeader>(query, [
        data.user_id,
        data.name,
        data.slug,
        data.plan,
      ]);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // find by slug
  async findBySlug(slug: string) {
    try {
      const query = `SELECT * FROM workspaces WHERE slug = ? AND deleted_at IS NULL`;
      const [result] = await this.pool.query<RowDataPacket[]>(query, [slug]);
      return result[0];
    } catch (error) {
      throw error;
    }
  }
}
