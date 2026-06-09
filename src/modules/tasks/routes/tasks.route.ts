import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { TaskAssigneeController, TaskController, TaskDependencyController } from "../../tasks/controller/tasks.controller";
import { AuthMiddleware, ValidationMiddleware } from "../../../middlewares/auth.middleware";
import { checkRole } from "../../../middlewares/check-role.middleware";
import { TaskAssigneeValidator, TaskDependencyValidator, TaskValidator } from "../validation/task.validation";

export class TaskRoutes implements Routes {
    public path: string = "/task";
    public router: Router = Router();

    private taskController = new TaskController();
    private taskAssigneeController = new TaskAssigneeController();
    private taskDependencyController = new TaskDependencyController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        //Tasks routes
        this.router.get("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.getTaskById);
        this.router.get("/all/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.getTaskByProjectId);
        this.router.post("/",AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskController.createTask);
        this.router.put("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), ValidationMiddleware.validate(TaskValidator.UpdateTask), this.taskController.updateTask);
        this.router.patch("/:id", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER']), this.taskController.deleteTask);
        
        //Task assignees routes
        this.router.post("/:taskId/assignees",AuthMiddleware.authenticateAccessToken(),ValidationMiddleware.validate(TaskAssigneeValidator.taskAssignee), this.taskAssigneeController.assignUser);
        this.router.get("/:taskId/assignees",AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskAssigneeController.getAssigneesByTaskId);
        this.router.delete("/:taskId/assignees/:userId", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']),this.taskAssigneeController.removeAssignee);
    
        //Task dependences routes
        this.router.post("/dependencies", AuthMiddleware.authenticateAccessToken(), checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), ValidationMiddleware.validate(TaskDependencyValidator.createDependency), this.taskDependencyController.createDependency);
        this.router.get("/tasks/:taskId/dependencies", AuthMiddleware.authenticateAccessToken(),checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskDependencyController.getDependenciesByTaskId);
        this.router.delete("/dependencies/:blockingTaskId/:dependentTaskId",AuthMiddleware.authenticateAccessToken(),checkRole(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskDependencyController.removeDependency);

        //Task priorities routes
        
    }
}