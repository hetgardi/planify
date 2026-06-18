import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import {
  TaskAssigneeController,
  TaskController,
  TaskDependencyController,
} from "../../tasks/controller/tasks.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { checkRole } from "../../../middlewares/check-role.middleware";
import {
  TaskAssigneeValidator,
  TaskDependencyValidator,
  TaskValidator,
} from "../validation/task.validation";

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
    this.router.get(
      "/:id",
      ValidationMiddleware.validate(TaskValidator.GetTaskById),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.getTaskById,
    );
    this.router.get(
      "/all/:id",
      ValidationMiddleware.validate(TaskValidator.GetTaskBySectionId),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.getTaskBySectionId,
    );
    this.router.get(
      "/all/project/:id",
      ValidationMiddleware.validate(TaskValidator.GetTaskByProjectId),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.getTaskByProjectId,
    );
    // `url is /task/create/:sectionId/?projectId=:projectId`
    this.router.post(
      "/create/project/:projectId",
      ValidationMiddleware.validate(TaskValidator.CreateTask),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.createTask,
    );

    this.router.post(
      "/create/section/:sectionId",
      ValidationMiddleware.validate(TaskValidator.CreateTask),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.createTask,
    );
    this.router.put(
      "/:id",
      ValidationMiddleware.validate(TaskValidator.UpdateTask),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.updateTask,
    );
    this.router.patch(
      "/:id",
      ValidationMiddleware.validate(TaskValidator.DeleteTask),
      AuthMiddleware.authenticateAccessToken(),
      this.taskController.deleteTask,
    );

    //Task assignees routes
    this.router.post(
      "/:taskId/assignees",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(TaskAssigneeValidator.taskAssignee),
      this.taskAssigneeController.assignUser,
    );
    this.router.get(
      "/:taskId/assignees",
      AuthMiddleware.authenticateAccessToken(),
      this.taskAssigneeController.getAssigneesByTaskId,
    );
    this.router.delete(
      "/:taskId/assignees/:userId",
      AuthMiddleware.authenticateAccessToken(),
      this.taskAssigneeController.removeAssignee,
    );

    //Task dependences routes
    // this.router.get("/tasks/:taskId/dependencies", AuthMiddleware.authenticateAccessToken(), this.taskDependencyController.getDependenciesByTaskId);
    this.router.post(
      "/dependencies",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(TaskDependencyValidator.createDependency),
      this.taskDependencyController.createDependency,
    );
    this.router.get(
      "/dependencies/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      this.taskDependencyController.getDependenciesByTaskId,
    );
    this.router.delete(
      "/dependencies/:blockingTaskId/:dependentTaskId",
      AuthMiddleware.authenticateAccessToken(),
      this.taskDependencyController.removeDependency,
    );
  }
}
