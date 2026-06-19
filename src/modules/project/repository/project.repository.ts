import connectionPool from "../../../database/mysql/client";
import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

import {
  CreateProjectData,
  Project,
  UpdateProjectData,
} from "../dto/project.dto";
import { Connection } from "mysql2";

export default class ProjectRepository {
  private pool = connectionPool;

  async getConnection(): Promise<PoolConnection> {
    return await this.pool.getConnection();
  }

  // -----------------------------
  // create project
  // -----------------------------
  async createProject(
    data: CreateProjectData,
    workspace_id: number,
    user_id: number,
    connection: PoolConnection,
  ): Promise<Project> {
    // console.log("in create project repository", data);
    // console.log("in create project repository workspace_id", workspace_id);
    // console.log("in create project repository user_id", user_id);
    const query = `insert into projects (workspace_id,user_id,name,description,template_type_id,visibility_type_id,status_id,start_date,end_date) 
    values (?,?,?,?,?,?,?,?,?);`;

    const values = [
      workspace_id,
      user_id,
      data.name,
      data.description ?? null,
      data.template_type_id ?? 1, // default template type id
      data.visibility_type_id ?? 1, // default visibility type id
      data.status_id ?? 1, // default status id
      data.start_date ?? new Date(), // default start date is now
      data.end_date ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // default end date is one week from now
    ];
    const runner = connection;
    // console.log('values', values);
    const [result] = await runner.query<ResultSetHeader>(query, values);

    // console.log('created.',result);

    // add creator as owner of the project
    await this.addOwner(
      { project_id: result.insertId, workspace_id: workspace_id, user_id: user_id },
      connection,
    );
    console.log('add owner work');

    return (await this.findById(result.insertId, connection)) as Project;
  }

  // -----------------------------
  // find project by id
  // -----------------------------
  async findById(
    id: number,
    connection?: PoolConnection,
  ): Promise<Project> {
    const runner = connection ?? this.pool;
    const [rows] = await runner.query<RowDataPacket[]>(
      `select * from projects where id = ? and deleted_at is null`,
      [id],
    );
    // console.log('rows in findbyid is ',rows);
    const row = rows[0] as Project | undefined;
    if (!row) {
      throw new Error(`Project with id ${id} not found`);
    }
    return row;
  }

  // -----------------------------
  // add project member
  // -----------------------------

  async addOwner(
    data: { project_id: number; workspace_id: number; user_id: number },
    connection: PoolConnection,
  ): Promise<void> {
    const query = `
      insert into project_roles (project_id,workspace_id,name,is_system) values (?, ?, 'Owner', 1);
    `;
    const runner = connection;
    const [roleResult] = await runner.query<ResultSetHeader>(query, [data.project_id, data.workspace_id]);

    const addProjectRoleQuery = `insert into project_role_permissions (project_role_id,permission_id) values
    (${roleResult.insertId},6),
    (${roleResult.insertId},7),
    (${roleResult.insertId},8),
    (${roleResult.insertId},9);`

    await runner.query(addProjectRoleQuery);

    console.log("2 query run");


    const addProjectMemberQuery = `
      insert into project_members (project_id, user_id, role_id) values
      (?, ?, ?);
    `;
    console.log('project_id',data.project_id,'userid is ',data.user_id,'role id',roleResult.insertId);
    
    await runner.query(addProjectMemberQuery, [data.project_id, data.user_id, roleResult.insertId]);
  }


  async addMember(
    data: { project_id: number; user_id: number; role_id: number },
    connection?: PoolConnection,
  ): Promise<void> {
    const query = `
      INSERT INTO project_members (
        project_id,
        user_id,
      )
      VALUES (?, ?, ?)
    `;

    const runner = connection ?? this.pool;

    await runner.query(query, [data.project_id, data.user_id, data.role_id]);
  }

  // ----------------------------------------
  // creator role from workspace
  // ----------------------------------------
  async getWorkspaceMemberRole(
    workspaceId: number,
    userId: number,
    connection?: PoolConnection,
  ): Promise<number | null> {
    console.log("in getWorkspaceMemberRole repository");
    const runner = connection ?? this.pool;

    const [rows] = await runner.query<RowDataPacket[]>(
      `
      SELECT role_id
      FROM workspace_members
      WHERE workspace_id = ?
      AND user_id = ?
      AND deleted_at IS NULL
      LIMIT 1
      `,
      [workspaceId, userId],
    );
    console.log("rows", rows);
    return rows.length ? rows[0].role_id : null;
  }

  // -----------------------------
  // check duplicate project name
  // -----------------------------
  async findByName(
    workspaceId: number,
    name: string,
    connection?: PoolConnection,
  ): Promise<Project | null> {
    const runner = connection ?? this.pool;

    const [rows] = await runner.query<RowDataPacket[]>(
      `SELECT * FROM projects WHERE workspace_id = ? AND name = ? AND deleted_at IS NULL`,
      [workspaceId, name],
    );

    return (rows[0] as Project) || null;
  }

  // ----------------------------------------
  // check project membership
  // ----------------------------------------
  async isProjectMember(projectId: number, userId: number): Promise<boolean> {
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
        SELECT id
        FROM project_members
        WHERE project_id = ?
        AND user_id = ?
        AND deleted_at IS NULL
        LIMIT 1
        `,
      [projectId, userId],
    );
    // console.log('is project member reached',rows);

    return rows.length > 0;
  }

  // ----------------------------------------
  // get projects where user is member
  // ----------------------------------------

  //for Frontend get names instead of ids

  async getMyProjects(workspaceId: number, userId: number): Promise<Project[]> {
    console.log("in get my project");
    const [rows] = await this.pool.query<RowDataPacket[]>(
      `
            SELECT
                p.*,

                ptt.name AS template_type,
                pvt.name AS visibility_type,
                ps.name AS status

            FROM projects p

            INNER JOIN project_members pm
                ON pm.project_id = p.id

            INNER JOIN project_template_types ptt
                ON ptt.id = p.template_type_id

            INNER JOIN project_visibility_types pvt
                ON pvt.id = p.visibility_type_id

            INNER JOIN project_statuses ps
                ON ps.id = p.status_id

            WHERE pm.user_id = ?
            AND p.workspace_id = ?
            AND pm.deleted_at IS NULL
            AND p.deleted_at IS NULL

            ORDER BY p.created_at DESC
            `,
      [userId, workspaceId],
    );

    console.log(rows);

    return rows as Project[];
  }

  // ----------------------------------------
  // update project
  // ----------------------------------------
  // ----------------------------------------
  // update project
  // ----------------------------------------
  async updateProject(
    projectId: number,
    data: UpdateProjectData,
  ): Promise<Project> {
    const query = `
        UPDATE projects
        SET
            name = ?,
            description = ?,
            template_type_id = ?,
            visibility_type_id = ?,
            status_id = ?,
            start_date = ?,
            end_date = ?
        WHERE id = ?
          AND deleted_at IS NULL
    `;

    const existingProject = await this.findById(projectId);

    await this.pool.query(query, [
      data.name ?? existingProject!.name,
      data.description ?? existingProject!.description,
      data.template_type_id ?? existingProject!.template_type_id,
      data.visibility_type_id ?? existingProject!.visibility_type_id,
      data.status_id ?? existingProject!.status_id,
      data.start_date ?? existingProject!.start_date,
      data.end_date ?? existingProject!.end_date,
      projectId,
    ]);

    return (await this.findById(projectId))!;
  }

  // ----------------------------------------
  // delete project
  // ----------------------------------------
  async deleteProject(projectId: number): Promise<void> {
    await this.pool.query(
      `
        UPDATE projects
        SET deleted_at = NOW()
        WHERE id = ?
          AND deleted_at IS NULL
        `,
      [projectId],
    );
  }
}
