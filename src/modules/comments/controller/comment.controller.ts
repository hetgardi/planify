import { Request, Response, NextFunction } from "express";
import { CommentService } from "../services/comment.service";
import { BadRequestException } from "../../../common/helpers/response/http-exception";
import { generalResponse } from "../../../common/helpers/response/general-response";

export default class CommentController {
    private commentService: CommentService;

    constructor() {
        this.commentService = new CommentService();
    }

    public createComment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const body = req.body as CreateComment;

        const user = req.user;

        if (!user || !user.id) {
            return next(new BadRequestException("User not found"));
        }

        try {
            const taskId = Number(req.params.taskId);

            if (Number.isNaN(taskId) || taskId <= 0) {
                throw new BadRequestException("Invalid task id");
            }

            const comment = await this.commentService.createComment(
                taskId,
                user.id,
                body,
            );

            generalResponse({
                req,
                res,
                data: comment,
                message: "Comment created successfully",
                statusCode: 201,
            });
        } catch (error) {
            next(error);
        }
    };

    public getCommentsByTaskId = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const taskId = Number(req.params.taskId);

            if (!taskId) {
                throw new BadRequestException("Invalid task id");
            }

            const comments = await this.commentService.getCommentsByTaskId(taskId);

            generalResponse({
                req,
                res,
                data: comments,
                message: "Comments fetched successfully",
                statusCode: 200,
            });
        } catch (error) {
            next(error);
        }
    };

    public updateComment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const body = req.body as UpdateComment;
        const user = req.user;

        if (!user?.id) {
            return next(new BadRequestException("User not found"));
        }

        try {
            const commentId = Number(req.params.commentId);

            if (Number.isNaN(commentId) || commentId <= 0) {
                throw new BadRequestException("Invalid comment id");
            }

            const updatedComment = await this.commentService.updateComment(commentId, body);

            generalResponse({
                req,
                res,
                data: updatedComment,
                message: "Comment updated successfully",
                statusCode: 200,
            });
        } catch (error) {
            next(error);
        }
    };

    public deleteComment = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        const user = req.user;

        if (!user?.id) {
            return next(new BadRequestException("User not found"));
        }

        try {
            const commentId = Number(req.params.commentId);

            if (Number.isNaN(commentId) || commentId <= 0) {
                throw new BadRequestException("Invalid comment id");
            }

            await this.commentService.deleteComment(commentId);

            generalResponse({
                req,
                res,
                data: null,
                message: "Comment deleted successfully",
                statusCode: 200,
            });
        } catch (error) {
            next(error);
        }
    };
}