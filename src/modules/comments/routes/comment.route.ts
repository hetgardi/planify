import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import CommentController from "../controller/comment.controller";
import { AuthMiddleware, ValidationMiddleware } from "../../../middlewares/auth.middleware";
import { CommentValidator } from "../validation/comment.validation";

export class CommentRoutes implements Routes {
    public path: string = "/comments";
    public router: Router = Router();

    private commentController = new CommentController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes(): void {

        // Create comment
        this.router.post(
            "/:taskId",
            ValidationMiddleware.validate(CommentValidator.createComment),
            AuthMiddleware.authenticateAccessToken(),
            this.commentController.createComment
        );

        // Get comments by task id
        this.router.get(
            "/:taskId",
            AuthMiddleware.authenticateAccessToken(),
            this.commentController.getCommentsByTaskId
        );

        // Update comment
        this.router.put(
            "/:commentId",
            ValidationMiddleware.validate(CommentValidator.updateComment),
            AuthMiddleware.authenticateAccessToken(),
            this.commentController.updateComment
        );

        // Delete comment
        this.router.delete(
            "/:commentId",
            AuthMiddleware.authenticateAccessToken(),
            this.commentController.deleteComment
        );
    }
}