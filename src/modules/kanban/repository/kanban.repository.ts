import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import {
  KanbanBoard,
  KanbanColumn,
  KanbanColumnRow,
  KanbanTask,
  KanbanTaskRow,
  KanbanAssigneeRow,
  MoveTaskPayload,
  UpdateTaskKanbanPayload,
} from "../interfaces/kanban.interface";

export class KanbanRepository {
  private pool: typeof connectionPool;

  constructor() {
    this.pool = connectionPool;
  }

  async getConnection(): Promise<PoolConnection> {
    return await this.pool.getConnection();
  }

  // ─── Verify project membership ─────────────────────────────────────────────
  async isUserInProject(userId: number, projectId: number): Promise<boolean> {
    const query = `
      SELECT COUNT(*) AS cnt
      FROM project_members
      WHERE project_id = ? AND user_id = ? AND deleted_at IS NULL
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [projectId, userId]);
    return (rows[0]?.cnt ?? 0) > 0;
  }

  // ─── Fetch project info ────────────────────────────────────────────────────
  async getProjectInfo(
    projectId: number
  ): Promise<{ id: number; workspace_id: number; name: string } | null> {
    const query = `
      SELECT id, workspace_id, name
      FROM projects
      WHERE id = ? AND deleted_at IS NULL
      LIMIT 1
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [projectId]);
    return rows.length > 0 ? (rows[0] as any) : null;
  }

  // ─── Fetch all sections (columns) for a project ────────────────────────────
  async getSectionsByProject(projectId: number): Promise<KanbanColumn[]> {
    const query = `
      SELECT
        s.id,
        s.project_id,
        s.workspace_id,
        s.name,
        s.display_order,
        COALESCE(s.color, '#6b7280') AS color,
        COUNT(t.id) AS task_count
      FROM sections s
      LEFT JOIN tasks t
        ON t.section_id = s.id
        AND t.deleted_at IS NULL
        AND t.is_archived = 0
      WHERE s.project_id = ? AND s.deleted_at IS NULL
      GROUP BY s.id
      ORDER BY s.display_order ASC
    `;
    const [rows] = await this.pool.query<KanbanColumnRow[]>(query, [projectId]);
    return rows.map((r) => ({ ...r, tasks: [] }));
  }

  // ─── Fetch all tasks for a project, enriched with type/priority/status name ─
  async getTasksByProject(projectId: number): Promise<KanbanTask[]> {
    const query = `
      SELECT
        t.id,
        t.workspace_id,
        t.project_id,
        t.user_id,
        t.section_id,
        t.sprint_id,
        t.parent_task_id,
        t.title,
        t.description_md,
        t.task_type_id,
        tt.name   AS task_type_name,
        t.priority_id,
        tp.name   AS priority_name,
        t.status_id,
        ts.name   AS status_name,
        t.story_points,
        t.subtask_level,
        t.start_date,
        t.due_date,
        t.completed_at,
        t.estimated_hours,
        t.logged_hours,
        t.progress_pct,
        t.is_archived,
        t.created_at,
        t.updated_at
      FROM tasks t
      LEFT JOIN task_types     tt ON tt.id = t.task_type_id
      LEFT JOIN task_priorities tp ON tp.id = t.priority_id
      LEFT JOIN task_statuses  ts ON ts.id = t.status_id
      WHERE t.project_id = ?
        AND t.deleted_at IS NULL
        AND t.is_archived = 0
        AND t.parent_task_id IS NULL
      ORDER BY t.section_id ASC, t.created_at DESC
    `;
    const [rows] = await this.pool.query<KanbanTaskRow[]>(query, [projectId]);
    return rows;
  }

  // ─── Fetch assignees for all tasks in a project (bulk) ────────────────────
  async getAssigneesByProject(projectId: number): Promise<KanbanAssigneeRow[]> {
    const query = `
      SELECT
        ta.task_id,
        ta.user_id,
        u.first_name,
        u.last_name,
        u.email,
        u.avatar_url 
      FROM task_assignees ta
      JOIN users u ON u.id = ta.user_id
      JOIN tasks t ON t.id = ta.task_id
      WHERE t.project_id = ?
        AND t.deleted_at  IS NULL
        AND ta.deleted_at IS NULL
    `;
    const [rows] = await this.pool.query<KanbanAssigneeRow[]>(query, [projectId]);
    return rows;
  }

  // ─── Get single task with enrichment ──────────────────────────────────────
  async getTaskById(taskId: number): Promise<KanbanTask | null> {
    const query = `
      SELECT
        t.*,
        tt.name AS task_type_name,
        tp.name AS priority_name,
        ts.name AS status_name
      FROM tasks t
      LEFT JOIN task_types     tt ON tt.id = t.task_type_id
      LEFT JOIN task_priorities tp ON tp.id = t.priority_id
      LEFT JOIN task_statuses  ts ON ts.id = t.status_id
      WHERE t.id = ? AND t.deleted_at IS NULL
      LIMIT 1
    `;
    const [rows] = await this.pool.query<KanbanTaskRow[]>(query, [taskId]);
    return rows.length > 0 ? rows[0] : null;
  }

  // ─── Move a task to a different section / update status ───────────────────
  async moveTask(
    payload: MoveTaskPayload,
    connection?: PoolConnection
  ): Promise<KanbanTask | null> {
    const fields: string[] = ["section_id = ?"];
    const values: unknown[] = [payload.new_section_id ?? null];

    if (payload.new_status_id !== undefined) {
      fields.push("status_id = ?");
      values.push(payload.new_status_id);
    }
    if (payload.new_priority_id !== undefined) {
      fields.push("priority_id = ?");
      values.push(payload.new_priority_id);
    }

    values.push(payload.task_id);
    const runner = connection ?? this.pool;

    const query = `
      UPDATE tasks
      SET ${fields.join(", ")}
      WHERE id = ? AND deleted_at IS NULL
    `;
    await runner.query<ResultSetHeader>(query, values);
    return this.getTaskById(payload.task_id);
  }

  // ─── Update task inline (title, priority, status, etc.) ───────────────────
  async updateTask(
    taskId: number,
    data: UpdateTaskKanbanPayload,
    connection?: PoolConnection
  ): Promise<KanbanTask | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    const allowed: (keyof UpdateTaskKanbanPayload)[] = [
      "title",
      "description_md",
      "section_id",
      "status_id",
      "priority_id",
      "due_date",
      "start_date",
      "story_points",
      "estimated_hours",
      "progress_pct",
      "task_type_id",
    ];

    for (const key of allowed) {
      if (key in data && data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key] ?? null);
      }
    }

    if (fields.length === 0) throw new Error("No fields provided for update");

    values.push(taskId);
    const runner = connection ?? this.pool;

    await runner.query<ResultSetHeader>(
      `UPDATE tasks SET ${fields.join(", ")} WHERE id = ? AND deleted_at IS NULL`,
      values
    );

    return this.getTaskById(taskId);
  }

  // ─── Reorder sections (bulk display_order update) ─────────────────────────
  async reorderSections(
    sections: Array<{ id: number; display_order: number }>,
    connection?: PoolConnection
  ): Promise<void> {
    const runner = connection ?? this.pool;
    // Run updates sequentially to avoid deadlocks on small sets
    for (const s of sections) {
      await runner.query<ResultSetHeader>(
        `UPDATE sections SET display_order = ? WHERE id = ? AND deleted_at IS NULL`,
        [s.display_order, s.id]
      );
    }
  }
}
