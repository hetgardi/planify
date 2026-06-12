"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskDependencyController = exports.TaskAssigneeController = exports.TaskController = void 0;
const general_response_1 = require("../../../common/helpers/response/general-response");
const tasks_service_1 = __importStar(require("../service/tasks.service"));
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class TaskController {
    constructor() {
        this.createTask = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const body = req.body;
            const user = req.user;
            if (!user || !user.id) {
                throw new http_exception_1.BadRequestException("User not found");
            }
            try {
                const projectData = yield this.taskService.getProjectBySectionId(Number(req.params.id));
                const projectId = projectData.project_id;
                const workspaceData = yield this.taskService.getWorkspaceByProjectId(projectId);
                const workspaceId = workspaceData.workspace_id;
                const task = yield this.taskService.createTask(Number(req.params.id), projectId, workspaceId, user.id, body);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: task,
                    message: "Task created successfully",
                    statusCode: 201
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getTaskById = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const task = yield this.taskService.getTaskById(Number(req.params.id));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: task,
                    message: "Task fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getTaskBySectionId = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const task = yield this.taskService.getTaskBySectionId(Number(req.params.id));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: task,
                    message: "Task fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.updateTask = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const body = req.body;
            try {
                const task = yield this.taskService.updateTask(Number(req.params.id), body);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: task,
                    message: "Task updated successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.deleteTask = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.taskService.deleteTask(Number(req.params.id));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: null,
                    message: "Task deleted successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.taskService = new tasks_service_1.default;
    }
}
exports.TaskController = TaskController;
class TaskAssigneeController {
    constructor() {
        this.assignUser = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            const user = req.user;
            if (!user || !user.id) {
                throw new http_exception_1.BadRequestException("User not found");
            }
            try {
                const assignee = yield this.taskAssigneeService.assignUser(Number(req.params.taskId), Number(req.body.user_id), user.id);
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: assignee,
                    message: "User assigned successfully",
                    statusCode: 201
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getAssigneesByTaskId = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const assignees = yield this.taskAssigneeService.getAssigneesByTaskId(Number(req.params.taskId));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: assignees,
                    message: "Assignees fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.removeAssignee = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.taskAssigneeService.removeAssignee(Number(req.params.taskId), Number(req.params.userId));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: null,
                    message: "Assignee removed successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.taskAssigneeService = new tasks_service_1.TaskAssigneeService();
    }
}
exports.TaskAssigneeController = TaskAssigneeController;
class TaskDependencyController {
    constructor() {
        this.createDependency = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const dependency = yield this.taskDependencyService.createDependency(Number(req.body.blocking_task_id), Number(req.body.dependent_task_id), Number(req.body.dependency_type_id));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: dependency,
                    message: "Dependency created successfully",
                    statusCode: 201
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.getDependenciesByTaskId = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                const dependencies = yield this.taskDependencyService.getDependenciesByTaskId(Number(req.params.taskId));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: dependencies,
                    message: "Dependencies fetched successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.removeDependency = (req, res, next) => __awaiter(this, void 0, void 0, function* () {
            try {
                yield this.taskDependencyService.removeDependency(Number(req.params.blockingTaskId), Number(req.params.dependentTaskId), Number(req.params.dependencyTypeId));
                (0, general_response_1.generalResponse)({
                    req,
                    res,
                    data: null,
                    message: "Dependency removed successfully",
                    statusCode: 200
                });
            }
            catch (error) {
                next(error);
            }
        });
        this.taskDependencyService = new tasks_service_1.TaskDependencyService();
    }
}
exports.TaskDependencyController = TaskDependencyController;
