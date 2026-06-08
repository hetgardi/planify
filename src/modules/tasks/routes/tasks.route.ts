import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { TaskController } from "../../tasks/controller/tasks.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";
import { checkRole } from "../../../middlewares/check-role.middleware";

export class TaskRoutes implements Routes {
    public path: string = "/task";
    public router: Router = Router();

    private taskController = new TaskController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.getTaskById);
        this.router.get("/", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.getTaskByProjectId)
        this.router.post("/",AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.createTask);
        this.router.put("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.updateTask);
        this.router.patch("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER']), this.taskController.deleteTask);
    }
}