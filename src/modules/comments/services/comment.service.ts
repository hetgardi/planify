import { ConflictException } from "../../../common/helpers/response/http-exception";
import CommentRepository from "../repository/comment.repository";

export class CommentService{
    private commentRepository: CommentRepository;

    constructor(){
        this.commentRepository = new CommentRepository();
    }

    async getCommentsByTaskId(taskId: number): Promise<Comment[]>{
        try{
            const comment = await this.commentRepository.findCommentsByTaskId(taskId);

            if(!comment){
                throw new ConflictException(
                    `No Comment found`
                );
            }

            return comment;
        }catch(error){
            throw error;
        }
    }

    async getCommentById(commentId: number): Promise<Comment> {
        try{
            const comment = await this.commentRepository.findById(commentId);

            if(!comment){
                throw new ConflictException(
                    `Comment not found`
                )
            }

            return comment;
        }catch(error){
            throw error;
        }
    }

    async createComment(taskId: number, userId: number, data: CreateComment): Promise<Comment>{
        const connection = await this.commentRepository.getConnection();

        try{
            await connection.beginTransaction();

            const commentData = {
                task_id: taskId,
                user_id: userId,
                body_markdown: data.body_markdown
            }

            if(data.mentioned_user_id !== undefined){
                Object.assign(commentData, {mentioned_user_id: data.mentioned_user_id})
            }

            const comment = await this.commentRepository.createComment(commentData, connection);

            await connection.commit();

            return comment;
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    async updateComment(commentId: number, data: UpdateComment): Promise<Comment>{
        const connection = await this.commentRepository.getConnection();

        try{
            await connection.beginTransaction();

            const comment = await this.commentRepository.updateComment({commentId, ...data}, connection);

            await connection.commit();

            if(!comment){
                throw new ConflictException(
                    `Comment not found`
                )
            }

            await connection.commit();

            return comment;
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    async deleteComment(commentId: number):Promise<void> {
        const connection = await this.commentRepository.getConnection();

        try{
            await connection.beginTransaction();

            const deleted = await this.commentRepository.deleteComment(commentId, connection);

            await connection.commit();

            if(!deleted){
                throw new ConflictException(
                    `Comment not found`
                )
            }

            await connection.commit();

        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }
}