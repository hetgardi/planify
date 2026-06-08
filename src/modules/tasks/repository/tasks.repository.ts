import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import { CreateTaskData, Task, UpdateTaskData } from "../interfaces/tasks.interface";

export default class TaskRepository {
    private pool: typeof connectionPool;

    constructor() {
        this.pool = connectionPool;
    }

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    //Create a new Task
    async create(
        data: {project_id: number, user_id: number} & CreateTaskData,
        connection?: PoolConnection
    ):Promise<Task> {

        const query = `
            INSERT INTO tasks (
                project_id,
                section_id,
                sprint_id,
                parent_task_id,
                user_id,
                title,
                description_md,
                task_type,
                priority,
                status,
                story_points,
                start_date,
                due_date,
                estimated_hours
            )
            VALUES (
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, ?, ?
            )
        `;

        const values = [
            data.project_id,
            data.section_id ?? null,
            data.sprint_id ?? null,
            data.parent_task_id ?? null,
            data.user_id,

            data.title,
            data.description_md ?? null,

            data.task_type ?? "task",
            data.priority ?? "medium",
            data.status ?? "todo",

            data.story_points ?? null,
            data.start_date ?? null,
            data.due_date ?? null,
            data.estimated_hours ?? null,
        ];

        const runner =
            connection ?? this.pool;

        const [result] =
            await runner.query<ResultSetHeader>(
                query,
                values
            );

        const task =
            await this.findById(
                result.insertId,
                connection
            );

        return task!;
    }

    //Find a task by id
    async findById(
        id: number,
        connection?: PoolConnection
    ): Promise<Task | null> {

        const query = `
            SELECT *
            FROM tasks
            WHERE id = ? AND deleted_at IS NULL
            LIMIT 1
        `;

        const runner =
            connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [id]
            );

        if (rows.length === 0) {
            return null;
        }

        return rows[0] as Task;
    }

    //Find task by title
    async findByTitle(title: string, connection?: PoolConnection): Promise<Task | null>{
        const query = `
            SELECT * FROM tasks WHERE title = ? AND deleted_at IS NULL
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(query, [title]);

        if(rows.length === 0){
            return null;
        }

        return rows[0] as Task;
    }

    //Find task by project_id
    async findByProjectId(
        projectId: number,
        connection?: PoolConnection
    ): Promise<Task[]> {

        const query = `
            SELECT *
            FROM tasks
            WHERE project_id = ?
              AND deleted_at IS NULL
            ORDER BY created_at DESC
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(
            query,
            [projectId]
        );

        return rows as Task[];
    }

    //Delete task by id
    async delete(
        id: number,
        connection?: PoolConnection
    ): Promise<Boolean> {

        const query = `
        UPDATE tasks
        SET deleted_at = NOW()
        WHERE id = ?
          AND deleted_at IS NULL
    `;

    const runner = connection ?? this.pool;

    const [result] =
        await runner.query<ResultSetHeader>(
            query,
            [id]
        );

    return result.affectedRows > 0;
    }

    //Update task by id
    async update(
        id: number,
        data: UpdateTaskData,
        connection?: PoolConnection
    ): Promise<Task | null> {

        const fields: string[] = [];
        const values: unknown[] = [];

        Object.entries(data).forEach(([key, value]) => {
            fields.push(`${key} = ?`);
            values.push(value);
        });

        if (fields.length === 0) {
            throw new Error("No fields provided for update");
        }

        const query = `
            UPDATE tasks
            SET ${fields.join(", ")}
            WHERE id = ?
              AND deleted_at IS NULL
        `;

        values.push(id);

        const runner = connection ?? this.pool;

        await runner.query<ResultSetHeader>(
            query,
            values
        );

        return await this.findById(id, connection);
    }
}

