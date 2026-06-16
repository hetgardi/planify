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

            const comment = await this.commentRepository.createComment({task_id: taskId, user_id: userId,  body_markdown: data.body_markdown });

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

            const comment = await this.commentRepository.updateComment({commentId, ...data});

            await connection.commit();

            if(!comment){
                throw new ConflictException(
                    `Comment not found`
                )
            }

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

            const deleted = await this.commentRepository.deleteComment(commentId);

            await connection.commit();

            if(!deleted){
                throw new ConflictException(
                    `Comment not found`
                )
            }

        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }
}