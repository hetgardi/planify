import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import { CreateSection, Section, UpdateSection, SectionRow } from "../interfaces/sections.interface";

export class SectionRepository {
    private pool: typeof connectionPool;

    constructor() {
        this.pool = connectionPool;
    }

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    async create(sectionData: CreateSection , connection?:PoolConnection): Promise<Section> {
        const query = `
            INSERT INTO sections (project_id,workspace_id,name,display_order,color) 
            VALUES (?, ?, ?, ?, ?)
        `;

        const conn = connection || this.pool;
        const [result] = await conn.execute<ResultSetHeader>(query, [
            sectionData.project_id,
            sectionData.workspace_id,
            sectionData.name,
            sectionData.display_order || 0,
            sectionData.color || '#FFFFFF'
        ]);

        return this.findById(result.insertId);
    }

    async findById(id: number): Promise<Section> {
        const query = `SELECT * FROM sections WHERE id = ? AND deleted_at IS NULL`;
        const [rows] = await this.pool.execute<SectionRow[]>(query, [id]);
        return rows[0] ?? null;
    }

    async findByProjectId(projectId: number): Promise<Section[]> {
        const query = `SELECT * FROM sections WHERE project_id  = ? AND deleted_at IS NULL ORDER BY display_order ASC`;
        const [rows] = await this.pool.execute<SectionRow[]>(query, [projectId]);
        return rows;
    }

    async findOneByName(name: string, projectId: number): Promise<Section> {
        const query = `SELECT * FROM sections WHERE name = ? AND project_id = ? AND deleted_at IS NULL`;
        const [rows] = await this.pool.execute<SectionRow[]>(query, [name, projectId]);
        return rows[0] ?? null;
    }

    async update(id: number, sectionData: UpdateSection): Promise<Section> {
        const name = sectionData.name || (await this.findById(id)).name;
        const display_order = sectionData.display_order || (await this.findById(id)).display_order;
        const color = sectionData.color || (await this.findById(id)).color;
        const query = `UPDATE sections SET name = ?, display_order = ?, color = ? WHERE id = ? AND deleted_at IS NULL`;
        await this.pool.execute<ResultSetHeader>(query, [
            name,
            display_order,
            color,
            id
        ]);

        return this.findById(id);
    }

    async delete(id: number): Promise<void> {
        const query = `
            UPDATE sections 
            SET deleted_at = NOW() 
            WHERE id = ? AND deleted_at IS NULL
        `;
        await this.pool.execute<ResultSetHeader>(query, [id]);
    }
}
