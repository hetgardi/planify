import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import {
  ListTask,
  ListTaskRow,
  ListAssigneeRow,
  ListProject,
  ListSection,
  ListSectionRow,
  UpdateListTaskPayload,
  CreateListTaskPayload,
} from "../interfaces/list.interface";

export class ListRepository {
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
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [
      projectId,
      userId,
    ]);
    return (rows[0]?.cnt ?? 0) > 0;
  }

  // ─── Fetch project info ────────────────────────────────────────────────────
  async getProjectInfo(projectId: number): Promise<ListProject | null> {
    const query = `
      SELECT
        p.id,
        p.name,
        p.workspace_id,
        p.start_date,
        p.end_date,
        ps.name AS status_name
      FROM projects p
      LEFT JOIN project_statuses ps ON ps.id = p.status_id
      WHERE p.id = ? AND p.deleted_at IS NULL
      LIMIT 1
    `;
    const [rows] = await this.pool.query<RowDataPacket[]>(query, [projectId]);
    return rows.length > 0 ? (rows[0] as ListProject) : null;
  }

  // ─── Fetch sections for a project (drives grouping) ────────────────────────
  async getSectionsByProject(projectId: number): Promise<ListSection[]> {
    const query = `
      SELECT id, name, display_order
      FROM sections
      WHERE project_id = ? AND deleted_at IS NULL
      ORDER BY display_order ASC
    `;
    const [rows] = await this.pool.query<ListSectionRow[]>(query, [projectId]);
    return rows;
  }

  // ─── Fetch all tasks for a project (flat, enriched, filtered, paginated) ─
  async getTasksByProject(
    projectId: number,
    params: {
      page: number;
      pageSize: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "asc" | "desc";
      status?: string;
      priority?: string;
    },
  ): Promise<ListTask[]> {
    const {
      page,
      pageSize,
      search,
      sortBy,
      sortOrder = "asc",
      status,
      priority,
    } = params;

    // Base query setup
    let query = `
      SELECT
        t.id,
        t.workspace_id,
        t.project_id,
        t.user_id,
        t.section_id,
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
        t.start_date,
        t.due_date,
        t.completed_at,
        t.estimated_hours,
        t.logged_hours,
        t.progress_pct,
        t.is_archived,
        t.created_at,
        t.updated_at,
        s.name    AS section_name
      FROM tasks t
      LEFT JOIN task_types      tt ON tt.id = t.task_type_id
      LEFT JOIN task_priorities tp ON tp.id = t.priority_id
      LEFT JOIN task_statuses   ts ON ts.id = t.status_id
      LEFT JOIN sections        s  ON s.id  = t.section_id AND s.deleted_at IS NULL
      WHERE t.project_id = ?
        AND t.deleted_at IS NULL
        AND t.is_archived = 0
        AND t.parent_task_id IS NULL
    `;

    // Query parameters array
    const queryParams: any[] = [projectId];

    // 1. Dynamic Filtering
    if (status) {
      query += ` AND ts.name = ?`;
      queryParams.push(status);
    }

    if (priority) {
      query += ` AND tp.name = ?`;
      queryParams.push(priority);
    }

    // 2. Text Search (Title or Description)
    if (search) {
      query += ` AND (t.title LIKE ? OR t.description_md LIKE ?)`;
      const searchPattern = `%${search}%`;
      queryParams.push(searchPattern, searchPattern);
    }

    // 3. Dynamic Sorting
    // To prevent SQL injection, sanitize the column name mapping if a custom sortBy is provided
    const allowedSortFields: Record<string, string> = {
      title: "t.title",
      status: "ts.name",
      priority: "tp.name",
      dueDate: "t.due_date",
      createdAt: "t.created_at",
      updatedAt: "t.updated_at",
    };

    const order = sortOrder.toUpperCase() === "DESC" ? "DESC" : "ASC";

    if (sortBy && allowedSortFields[sortBy]) {
      query += ` ORDER BY ${allowedSortFields[sortBy]} ${order}`;
    } else {
      // Default fallback sorting matching your original logic
      query += ` ORDER BY t.section_id ASC, COALESCE(t.due_date, t.created_at) ASC`;
    }

    // 4. Pagination
    const offset = (page - 1) * pageSize;
    query += ` LIMIT ? OFFSET ?`;
    queryParams.push(pageSize, offset);

    // Execution
    const [rows] = await this.pool.query<ListTaskRow[]>(query, queryParams);
    return rows;
  }

  // ─── Fetch assignees for all tasks in a project (bulk) ────────────────────
  async getAssigneesByProject(projectId: number): Promise<ListAssigneeRow[]> {
    const query = `
      SELECT
        ta.task_id,
        ta.user_id,
        u.first_name,
        u.last_name,
        u.email,
        u.avatar_url
      FROM task_assignees ta
      JOIN users  u ON u.id  = ta.user_id
      JOIN tasks  t ON t.id  = ta.task_id
      WHERE t.project_id = ?
        AND t.deleted_at  IS NULL
        AND ta.deleted_at IS NULL
    `;
    const [rows] = await this.pool.query<ListAssigneeRow[]>(query, [projectId]);
    return rows;
  }

  // ─── Get single task ──────────────────────────────────────────────────────
  async getTaskById(taskId: number): Promise<ListTask | null> {
    const query = `
      SELECT
        t.*,
        tt.name AS task_type_name,
        tp.name AS priority_name,
        ts.name AS status_name,
        s.name  AS section_name
      FROM tasks t
      LEFT JOIN task_types      tt ON tt.id = t.task_type_id
      LEFT JOIN task_priorities tp ON tp.id = t.priority_id
      LEFT JOIN task_statuses   ts ON ts.id = t.status_id
      LEFT JOIN sections        s  ON s.id  = t.section_id AND s.deleted_at IS NULL
      WHERE t.id = ? AND t.deleted_at IS NULL
      LIMIT 1
    `;
    const [rows] = await this.pool.query<ListTaskRow[]>(query, [taskId]);
    return rows.length > 0 ? rows[0] : null;
  }

  // ─── Create task (inline "add task" row at bottom of a section) ───────────
  async createTask(
    projectId: number,
    workspaceId: number,
    userId: number,
    data: CreateListTaskPayload,
    connection?: PoolConnection,
  ): Promise<number> {
    const runner = connection ?? this.pool;
    const [result] = await runner.query<ResultSetHeader>(
      `INSERT INTO tasks
        (workspace_id, project_id, user_id, section_id, title, status_id, priority_id, start_date, due_date, estimated_hours)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        workspaceId,
        projectId,
        userId,
        data.section_id ?? null,
        data.title,
        data.status_id ?? null,
        data.priority_id ?? null,
        data.start_date ?? null,
        data.due_date ?? null,
        data.estimated_hours ?? null,
      ],
    );
    return result.insertId;
  }

  // ─── Update task (inline cell edit, detail panel save) ─────────────────────
  async updateTask(
    taskId: number,
    data: UpdateListTaskPayload,
    connection?: PoolConnection,
  ): Promise<ListTask | null> {
    const fields: string[] = [];
    const values: unknown[] = [];

    const allowed: (keyof UpdateListTaskPayload)[] = [
      "title",
      "start_date",
      "due_date",
      "progress_pct",
      "status_id",
      "priority_id",
      "estimated_hours",
      "section_id",
      "story_points",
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
      values,
    );

    return this.getTaskById(taskId);
  }

  // ─── Soft delete task (row "Delete" action) ─────────────────────────────────
  async deleteTask(taskId: number, connection?: PoolConnection): Promise<void> {
    const runner = connection ?? this.pool;
    await runner.query<ResultSetHeader>(
      `UPDATE tasks SET deleted_at = NOW() WHERE id = ? AND deleted_at IS NULL`,
      [taskId],
    );
  }
}
