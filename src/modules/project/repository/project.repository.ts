import connectionPool from "../../../database/mysql/client";
import {
    PoolConnection,
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { CreateProjectData, Project, UpdateProjectData } from "../dto/project.dto";
import { Connection } from "mysql2";

export default class ProjectRepository {

    private pool = connectionPool;

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    // -----------------------------
    // create project
    // -----------------------------
    async createProject(data: CreateProjectData, connection?: PoolConnection): Promise<Project> {
        console.log("in create project repository" ,data);
        const query = `
         INSERT INTO projects (
        workspace_id,
        user_id,
        name,
        description,
        template_type_id,
        visibility_type_id,
        status_id,
        start_date,
        end_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `

        const values = [
            data.workspace_id,
            data.user_id,
            data.name,
            data.description ?? null,
            data.template_type_id,
            data.visibility_type_id,
            1, //active status when project created
            data.start_date ?? null,
            data.end_date ?? null,
        ];

        const runner = connection ?? this.pool;

        const [result] = await runner.query<ResultSetHeader>(query, values);
        return (await this.findById(result.insertId, connection))!;
    }


    // -----------------------------
    // find project by id
    // -----------------------------
    async findById(
        id: number,
        connection?: PoolConnection,
    ): Promise<Project | null> {
        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(
            `select * from projects where id = ? and deleted_At is null`,
            [id],
        )

        return rows[0] as Project || null;
    }


    // -----------------------------
    // add project member
    // ----------------------------- 

    //pass project role here 

    async addMember(
        data: { project_id: number; user_id: number ,role_id:number},
        connection?: PoolConnection,
    ): Promise<void> {
        const query = `
      INSERT INTO project_members (
        project_id,
        user_id,
        role_id
      )
      VALUES (?, ?, ?)
    `;

        const runner = connection ?? this.pool;

        await runner.query(query, [data.project_id, data.user_id,data.role_id]);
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
    console.log("rows" ,rows);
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

        return rows[0] as Project || null;
    }


    // ----------------------------------------
    // check project membership
    // ----------------------------------------
    async isProjectMember(
    projectId: number,
    userId: number,
    ): Promise<boolean> {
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

    return rows.length > 0;
    }



    // ----------------------------------------
    // get projects where user is member
    // ----------------------------------------

    //for Frontend get names instead of ids 

    async getMyProjects(
        workspaceId: number,
        userId: number,
    ): Promise<Project[]> {
        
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

    await this.pool.query(
        query,
        [
            data.name ?? existingProject!.name,
            data.description ?? existingProject!.description,
            data.template_type_id ?? existingProject!.template_type_id,
            data.visibility_type_id ?? existingProject!.visibility_type_id,
            data.status_id ?? existingProject!.status_id,
            data.start_date ?? existingProject!.start_date,
            data.end_date ?? existingProject!.end_date,
            projectId,
        ],
    );

    return (await this.findById(projectId))!;
}




// ----------------------------------------
// delete project
// ----------------------------------------
async deleteProject(
    projectId: number,
): Promise<void> {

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

