import connectionPool from "../../../database/mysql/client";
import {
    PoolConnection,
    ResultSetHeader,
    RowDataPacket
} from "mysql2/promise";

import { CreateProjectData, Project } from "../dto/project.dto";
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
        const query = `
         INSERT INTO projects (
        workspace_id,
        user_id,
        name,
        description,
        template_type,
        visibility,
        status,
        start_date,
        end_date
      )
      VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', ?, ?)
        `;

        const values = [
            data.workspace_id,
            data.user_id,
            data.name,
            data.description ?? null,
            data.template_type ?? "KANBAN",
            data.visibility ?? "PRIVATE",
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
        data: { project_id: number; user_id: number ,project_role:string},
        connection?: PoolConnection,
    ): Promise<void> {
        const query = `
      INSERT INTO project_members (
        project_id,
        user_id,
        project_role
      )
      VALUES (?, ?, ?)
    `;

        const runner = connection ?? this.pool;

        await runner.query(query, [data.project_id, data.user_id,data.project_role]);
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


}

