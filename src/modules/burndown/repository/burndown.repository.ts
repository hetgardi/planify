import { RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import { BurnProject, BurnTask, BurnTaskRow } from "../interfaces/burndown.interface";

export class BurndownRepository {
  private pool: typeof connectionPool;

  constructor() {
    this.pool = connectionPool;
  }

  // ─── Access guard ──────────────────────────────────────────────────────────
  async isUserInProject(userId: number, projectId: number): Promise<boolean> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS cnt
       FROM project_members
       WHERE project_id = ? AND user_id = ? AND deleted_at IS NULL`,
      [projectId, userId]
    );
    return (rows[0]?.cnt ?? 0) > 0;
  }

  // ─── Project metadata ─────────────────────────────────────────────────────
  async getProjectInfo(projectId: number): Promise<BurnProject | null> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `SELECT
         p.id,
         p.name,
         p.workspace_id,
         p.start_date,
         p.end_date,
         ps.name AS status_name
       FROM projects p
       LEFT JOIN project_statuses ps ON ps.id = p.status_id
       WHERE p.id = ? AND p.deleted_at IS NULL
       LIMIT 1`,
      [projectId]
    );
    return rows.length > 0 ? (rows[0] as BurnProject) : null;
  }

  // ─── All non-archived, non-subtask tasks for a project ────────────────────
  /**
   * `created_at` doubles as "scope added on this day" — when the task was added
   * to the project. `completed_at` is "scope removed on this day" — when the
   * task moved into a terminal (done/cancelled) status.
   *
   * Tasks may have completed_at populated by a DB trigger/application logic
   * when status_id transitions to a terminal status_id. If completed_at is
   * NULL but the status is terminal (e.g. legacy data, manual status flips),
   * we fall back to updated_at in the service layer.
   */
  async getTasksByProject(projectId: number): Promise<BurnTask[]> {
    const [rows] = await this.pool.query<BurnTaskRow[]>(
      `SELECT
         t.id,
         t.title,
         t.story_points,
         t.estimated_hours,
         t.logged_hours,
         t.progress_pct,
         t.status_id,
         ts.name        AS status_name,
         ts.is_terminal,
         t.completed_at,
         t.created_at,
         t.due_date,
         t.start_date,
         s.name         AS section_name,
         tp.name        AS priority_name,
         t.updated_at
       FROM tasks t
       LEFT JOIN task_statuses   ts ON ts.id = t.status_id
       LEFT JOIN sections         s  ON s.id  = t.section_id AND s.deleted_at IS NULL
       LEFT JOIN task_priorities  tp ON tp.id = t.priority_id
       WHERE t.project_id = ?
         AND t.deleted_at  IS NULL
         AND t.is_archived = 0
         AND t.parent_task_id IS NULL
       ORDER BY t.created_at ASC`,
      [projectId]
    );
    return rows;
  }
}
