import connectionPool from "../../../database/mysql/client";
import { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise";

export default class CommentRepository {
    private pool: typeof connectionPool;

    constructor() {
        this.pool = connectionPool;
    }

    async getConnection(): Promise<PoolConnection> {
        return await this.pool.getConnection();
    }

    async findById(commentId: number, connection?: PoolConnection): Promise<Comment | null>{
        const query = `
            SELECT * FROM comments where comment_id = ?
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(query, [commentId]);

        if(rows.length === 0){ 
            return null;
        }

        return rows[0] as Comment;
    }

    async findCommentsByTaskId(taskId: number, connection?: PoolConnection): Promise<Comment[] | null>{
        const query = `
            SELECT * FROM comments where task_id = ?
        `;

        const runner = connection ?? this.pool;

        const [rows] = await runner.query<RowDataPacket[]>(query, [taskId]);

        if(rows.length === 0){
            return null;
        }

        return rows as Comment[];
    }

    async createComment(data: CreateComment & {user_id: number}, connection?: PoolConnection): Promise<Comment> {
        const query = `
            INSERT INTO comments (task_id, user_id, body_markdown) VALUES (?, ?, ?)
        `;

        const values = [data.task_id, data.user_id, data.body_markdown];

        const runner = connection ?? this.pool;

        const [result] = await runner.query<ResultSetHeader>(
            query, values
        );

        const comment = await this.findById(result.insertId, connection);

        return comment!;
    }

    async updateComment(data: {commentId: number} & UpdateComment, connection?: PoolConnection): Promise<Comment | null> {
        const query = `
            UPDATE comments SET body_markdown = ? WHERE comment_id = ?
        `;

        const values = [data.body_markdown, data.commentId];

        const runner = connection ?? this.pool;

        await runner.query<ResultSetHeader>(query, values);

        return await this.findById(data.commentId, connection);
    }

    async deleteComment(commentId: number, connection?: PoolConnection): Promise<Boolean>{
        const query = `
            DELETE INTO comments WHERE comment_id = ?
        `;

        const values = [commentId];

        const runner = connection ?? this.pool;

        const [result] = await runner.query<ResultSetHeader>(query, values);

        return result.affectedRows > 0;
    }
}