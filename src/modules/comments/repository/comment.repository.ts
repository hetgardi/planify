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

    async createComment(data: CreateComment & {user_id: number, mentioned_user_id?: number}, connection?: PoolConnection): Promise<Comment> {
        const query = `
            INSERT INTO comments (task_id, user_id, body_markdown) VALUES (?, ?, ?)
        `;

        const values = [data.task_id, data.user_id, data.body_markdown];

        const runner = connection ?? this.pool;

        const [result] = await runner.query<ResultSetHeader>(
            query, values
        );

        const commentId = result.insertId;

        if(data.mentioned_user_id){
            await runner.query(
                `INSERT INTO comment_mentions (comment_id, task_id, mentioned_user_id) VALUES (?, ?, ?)`,
                [commentId, data.task_id, data.mentioned_user_id]
            )
        }

        return (await this.findById(commentId, connection))!;
    }

    async updateComment(data: {commentId: number; body_markdown: string; mentioned_user_id?: number}, connection?: PoolConnection): Promise<Comment | null> {
        const query = `
            UPDATE comments SET body_markdown = ? WHERE comment_id = ?
        `;

        const values = [data.body_markdown, data.commentId];

        const runner = connection ?? this.pool;

        await runner.query<ResultSetHeader>(query, values);

        const [mentions] = await runner.query<RowDataPacket[]>(
            ` SELECT mentioned_user_id FROM comment_mentions WHERE comment_id = ?`,
            [data.commentId]
        );

        const currentMention = mentions[0]?.mentioned_user_id;

        if(currentMention !== data.mentioned_user_id){
            if(data.mentioned_user_id){
                await runner.query(
                `UPDATE comment_mentions SET mentioned_user_id = ? WHERE comment_id = ?`,
                [data.mentioned_user_id, data.commentId]
            )
            }else{
                await runner.query(
                    `DELETE FROM comment_mentions WHERE comment_id = ?`,
                    [data.commentId]
                )
            }
        }

        return await this.findById(data.commentId, connection);
    }

    async deleteComment(commentId: number, connection?: PoolConnection): Promise<Boolean>{
        const query = `
            DELETE FROM comments WHERE id = ?
        `;

        const values = [commentId];

        const runner = connection ?? this.pool;

        const [result] = await runner.query<ResultSetHeader>(query, values);

        return result.affectedRows > 0;
    }
}