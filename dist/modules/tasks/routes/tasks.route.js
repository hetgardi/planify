"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskRoutes = void 0;
const express_1 = require("express");
const tasks_controller_1 = require("../../tasks/controller/tasks.controller");
const auth_middleware_1 = require("../../../middlewares/auth.middleware");
const check_role_middleware_1 = require("../../../middlewares/check-role.middleware");
const task_validation_1 = require("../validation/task.validation");
class TaskRoutes {
    constructor() {
        this.path = "/task";
        this.router = (0, express_1.Router)();
        this.taskController = new tasks_controller_1.TaskController();
        this.taskAssigneeController = new tasks_controller_1.TaskAssigneeController();
        this.taskDependencyController = new tasks_controller_1.TaskDependencyController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        //Tasks routes
        this.router.get("/:id", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskController.getTaskById);
        this.router.get("/all/:id", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskController.getTaskBySectionId);
        this.router.post("/create", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskController.createTask);
        this.router.put("/:id", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), auth_middleware_1.ValidationMiddleware.validate(task_validation_1.TaskValidator.UpdateTask), this.taskController.updateTask);
        this.router.patch("/:id", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskController.deleteTask);
        //Task assignees routes
        this.router.post("/:taskId/assignees", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), auth_middleware_1.ValidationMiddleware.validate(task_validation_1.TaskAssigneeValidator.taskAssignee), this.taskAssigneeController.assignUser);
        this.router.get("/:taskId/assignees", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskAssigneeController.getAssigneesByTaskId);
        this.router.delete("/:taskId/assignees/:userId", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), (0, check_role_middleware_1.checkRole)(['ADMIN', 'PROJECT_MANAGER', 'DEVELOPER']), this.taskAssigneeController.removeAssignee);
        //Task dependences routes
        this.router.post("/dependencies", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), auth_middleware_1.ValidationMiddleware.validate(task_validation_1.TaskDependencyValidator.createDependency), this.taskDependencyController.createDependency);
        // this.router.get("/tasks/:taskId/dependencies", AuthMiddleware.authenticateAccessToken(), this.taskDependencyController.getDependenciesByTaskId);
        this.router.get("/dependencies/:taskId", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskDependencyController.getDependenciesByTaskId);
        this.router.delete("/dependencies/:blockingTaskId/:dependentTaskId", auth_middleware_1.AuthMiddleware.authenticateAccessToken(), this.taskDependencyController.removeDependency);
    }
}
exports.TaskRoutes = TaskRoutes;
