import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";
import connectionPool from "../../../database/mysql/client";
import { CreateTaskData, Project, Section, Task, TaskAssignee, TaskDependency, UpdateTaskData } from "../interfaces/tasks.interface";
import { count } from "node:console";

export default class TaskRepository {
    private pool: typeof connectionPool;

    constructor() {
        this.pool = connectionPool;
    }

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    //Get Project by section id
    async findProjectBySectionId(sectionId: number, connection?: PoolConnection): Promise<Section | null> {
        const query = `
            SELECT * FROM sections where id = ?
        `;

        const runner = connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [sectionId]
            );

        if (rows.length === 0) {
            return null;
        }

        return rows[0] as Section;
    }
    // async findTaskByProjectId(projectId: number, limit: number, offset: number, connection?: PoolConnection): Promise<Task[]> {
    //     const query = `
    //         SELECT *
    //         FROM tasks
    //         WHERE project_id=?
    //         ORDER BY created_at DESC
    //         LIMIT ?
    //         OFFSET ?
    //     `;

    //     const runner = connection ?? this.pool;

    //     const [rows] =
    //         await runner.query<RowDataPacket[]>(
    //             query,
    //             [projectId, limit, offset]
    //         );

    //     return rows as Task[];
    // }

    async findTaskByProjectId(
        projectId: number,
        title: string | null,
        status: string | null,
        priority: string | null,
        taskType: string | null,
        section: string | null,
        sprint: string | null,
        sortBy: string = 'created_at',
        sortOrder: 'ASC' | 'DESC' = 'DESC',
        limit: number = 10,
        offset: number = 0,
        connection?: PoolConnection): Promise<Task[]> {

        const sortableColumns: Record<string, string> = {
            title: "t.title",
            created_at: "t.created_at",
            due_date: "t.due_date",
            priority: "tp.display_order",
            status: "ts.display_order",
        };
        const orderBy =
            sortableColumns[sortBy] ?? "t.created_at";

        const direction =
            sortOrder === "ASC" ? "ASC" : "DESC";
        const query = `
        SELECT
            t.id,
            t.title,
            t.description_md,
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
            t.updated_at,

            CONCAT(u.first_name,' ',u.last_name) AS created_by,

            tt.name AS task_type,

            tp.name AS priority,

            ts.name AS status,

            s.name AS section,

            sp.name AS sprint

        FROM tasks t

        INNER JOIN users u
        ON u.id = t.user_id

        LEFT JOIN task_types tt
        ON tt.id = t.task_type_id

        LEFT JOIN task_priorities tp
        ON tp.id = t.priority_id

        LEFT JOIN task_statuses ts
        ON ts.id = t.status_id

        LEFT JOIN sections s
        ON s.id = t.section_id

        LEFT JOIN sprints sp
        ON sp.id = t.sprint_id

        WHERE
            t.project_id = ?
            AND t.deleted_at IS NULL
            AND t.is_archived = 0

            AND (
                ? IS NULL
                OR t.title LIKE CONCAT('%', ?, '%')
                OR t.description_md LIKE CONCAT('%', ?, '%')
            )

            AND (
                ? IS NULL
                OR ts.name = ?
            )

            AND (
                ? IS NULL
                OR tp.name = ?
            )

            AND (
                ? IS NULL
                OR tt.name = ?
            )

            AND (
                ? IS NULL
                OR s.name = ?
            )

            AND (
                ? IS NULL
                OR sp.name = ?
            )

        ORDER BY ${orderBy} ${direction}

        LIMIT ?
        OFFSET ?;
        `;

        const runner = connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [
                    projectId,
                    title, title, title,
                    status, status,
                    priority, priority,
                    taskType, taskType,
                    section, section,
                    sprint, sprint,
                    limit,
                    offset,
                ]
            );
        
        console.log('rows is ', rows);

        return rows as Task[];
    }

    //Get workspace by project id
    async findWorkspaceByProjectId(projectId: number, connection?: PoolConnection): Promise<Project | null> {
        const query = `
            SELECT * FROM projects where id = ?
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(query, [projectId]);

        if (rows.length === 0) {
            return null;
        }

        return rows[0] as Project;
    }

    //Create a new Task
    async create(
        data: { section_id: number | null, project_id: number, workspace_id: number, user_id: number, subtask_level?: number } & CreateTaskData,
        connection?: PoolConnection
    ): Promise<Task> {

        const query = `
            INSERT INTO tasks (
                workspace_id,
                project_id,
                user_id,
                section_id,
                parent_task_id,
                title,
                description_md,
                task_type_id,
                priority_id,
                status_id,
                estimated_hours,
                start_date,
                due_date,
                subtask_level
            )
            VALUES (?, ?, ?, ?, ?,?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            data.workspace_id,
            data.project_id,
            data.user_id,
            data.section_id ?? null,
            data.parent_task_id ?? null,
            data.title,
            data.description_md ?? null,
            data.task_type_id ?? 3,
            data.priority_id ?? 2,
            data.status_id ?? 1,
            data.estimated_hours ?? 40,
            data.start_date ?? new Date(),
            data.due_date ?? null,
            data.subtask_level ?? 0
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
    async findByTitle(title: string, connection?: PoolConnection): Promise<Task | null> {
        const query = `
            SELECT * FROM tasks WHERE title = ? AND deleted_at IS NULL
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(query, [title]);

        if (rows.length === 0) {
            return null;
        }

        return rows[0] as Task;
    }

    //Find task by project_id
    async findTaskBySectionId(
        sectionId: number | null,
        connection?: PoolConnection
    ): Promise<Task[]> {

        const query = `
            SELECT *
            FROM tasks
            WHERE section_id = ?
              AND deleted_at IS NULL
            ORDER BY created_at DESC
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(
            query,
            [sectionId]
        );

        return rows as Task[];
    }
    async isUserInvitedToProject(
        userId: number,
        projectId: number,
        connection?: PoolConnection
    ): Promise<boolean> {

        const query = `
            SELECT COUNT(*) as count
            FROM project_members
            WHERE project_id = ?
              AND user_id = ?
              AND deleted_at IS NULL
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(
            query,
            [projectId, userId]
        );

        console.log('project id:', projectId, 'user id:', userId, 'is user invited to project:', 'count ', rows[0].count, 'and', rows[0].count > 0);

        return rows[0].count > 0;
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
            if (value !== undefined) {
                fields.push(`${key} = ?`);
                values.push(value);
            }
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

export class TaskAssigneeRepository {

    private pool = connectionPool;

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    async findByAsigneeId(taskId: number, userId: number): Promise<TaskAssignee | undefined> {
        const query = `
            SELECT * FROM task_assignees WHERE task_id = ? and user_id = ? AND deleted_at IS NULL
        `;
        const [result] = await this.pool.query<RowDataPacket[]>(
            query, [taskId, userId]
        );

        return result[0] as TaskAssignee | undefined;
    }

    async assignUser(
        taskId: number,
        userId: number,
        assignedBy: number,
    ): Promise<TaskAssignee | undefined> {
        const query = `
            INSERT INTO task_assignees (
                task_id,
                user_id,
                assigned_by
            )
            VALUES (?, ?, ?)
        `;


        const [row] = await this.pool.query<ResultSetHeader>(
            query,
            [
                taskId,
                userId,
                assignedBy
            ]
        );
        // console.log('rows is ',row);
        // table has combine primary key of task_id and user_id, so we can use either of them to find the asignee

        return await this.findByAsigneeId(
            taskId,
            userId
        );
    }

    async getAssigneesByTaskId(
        taskId: number,
        connection?: PoolConnection
    ): Promise<TaskAssignee[]> {

        const query = `
            SELECT task_assignees.*, CONCAT(users.first_name, ' ', users.last_name) AS user_name, users.email
            FROM task_assignees
            inner join users on task_assignees.user_id = users.id
            WHERE task_assignees.task_id = ?
              AND task_assignees.deleted_at IS NULL
            ORDER BY task_assignees.assigned_at ASC
        `;

        const runner = connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [taskId]
            );

        return rows as TaskAssignee[];
    }

    async findByTaskAndUser(
        taskId: number,
        userId: number,
        connection?: PoolConnection
    ): Promise<TaskAssignee | undefined> {

        const query = `
            SELECT *
            FROM task_assignees
            WHERE task_id = ?
              AND user_id = ?
              AND deleted_at IS NULL
            LIMIT 1
        `;

        const runner = connection ?? this.pool;

        const [result] = await runner.query<RowDataPacket[]>(query, [taskId, userId]);

        return result[0] as TaskAssignee | undefined;
    }

    async removeAssignee(
        taskId: number,
        userId: number,
    ): Promise<boolean> {

        const query = `
            UPDATE task_assignees
            SET deleted_at = NOW()
            WHERE task_id = ?
              AND user_id = ?
              AND deleted_at IS NULL
        `;


        const [result] =
            await this.pool.query<ResultSetHeader>(
                query,
                [
                    taskId,
                    userId
                ]
            );

        return result.affectedRows > 0;
    }
}

export class TaskDependencyRepository {

    private pool = connectionPool;

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    async findByDependencyId(
        dependencyId: number,
    ): Promise<TaskDependency | undefined> {

        const query = `
            SELECT *
            FROM task_dependencies
            WHERE id = ?
        `;

        const [rows] =
            await this.pool.query<RowDataPacket[]>(
                query,
                [dependencyId]
            );

        return rows[0] as TaskDependency | undefined;
    }

    async createDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        dependencyTypeId: number,
    ): Promise<TaskDependency | undefined> {

        // const query = `
        //     INSERT INTO task_dependencies (
        //         blocking_task_id,
        //         dependent_task_id,
        //         dependency_type_id
        //     )
        //     VALUES (?, ?, ?)
        // `;

        const query = 'insert into task_dependencies (blocking_task_id, dependent_task_id, dependency_type_id) values (?, ?, ?)';


        const [result] =
            await this.pool.query<ResultSetHeader>(
                query,
                [
                    blockingTaskId,
                    dependentTaskId,
                    dependencyTypeId
                ]
            );

        return await this.findByDependencyId(
            result.insertId,
        );
    }

    async getDependenciesByTaskId(
        taskId: number,
        connection?: PoolConnection
    ): Promise<TaskDependency[]> {

        const query = `
            SELECT *
            FROM task_dependencies
            WHERE 
                blocking_task_id = ?
                OR dependent_task_id = ?
            
        `;

        const runner = connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [
                    taskId,
                    taskId
                ]
            );

        return rows as TaskDependency[];
    }

    async findDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        dependencyTypeId: number,
        connection?: PoolConnection
    ): Promise<TaskDependency | undefined> {

        const query = `
            SELECT *
            FROM task_dependencies
            WHERE blocking_task_id = ?
              AND dependent_task_id = ?
              AND dependency_type_id = ?
        `;

        const runner = connection ?? this.pool;

        const [rows] =
            await runner.query<RowDataPacket[]>(
                query,
                [
                    blockingTaskId,
                    dependentTaskId,
                    dependencyTypeId
                ]
            );

        return rows[0] as TaskDependency | undefined;
    }

    async removeDependency(
        blockingTaskId: number,
        dependentTaskId: number,
    ): Promise<boolean> {

        const query = `
            DELETE FROM task_dependencies
            WHERE blocking_task_id = ?
              AND dependent_task_id = ? 
        `;

        const [result] =
            await this.pool.query<ResultSetHeader>(
                query,
                [
                    blockingTaskId,
                    dependentTaskId,
                ]
            );

        return result.affectedRows > 0;
    }
}