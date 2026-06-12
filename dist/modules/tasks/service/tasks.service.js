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
exports.TaskDependencyService = exports.TaskAssigneeService = void 0;
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const tasks_repository_1 = __importStar(require("../repository/tasks.repository"));
class TaskService {
    constructor() {
        this.taskRepository = new tasks_repository_1.default();
    }
    getProjectBySectionId(sectionId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const project = yield this.taskRepository.findProjectBySectionId(sectionId);
                if (!project) {
                    throw new http_exception_1.ConflictException(`Project not found with section id: ${sectionId}`);
                }
                return project;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getWorkspaceByProjectId(projectId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const workspace = yield this.taskRepository.findWorkspaceByProjectId(projectId);
                if (!workspace) {
                    throw new http_exception_1.ConflictException(`Workspace not found with project id: ${projectId}`);
                }
                return workspace;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getTaskById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const task = yield this.taskRepository.findById(id);
                if (!task) {
                    throw new http_exception_1.ConflictException(`Task not found`);
                }
                return task;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getTaskByTitle(title) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const task = yield this.taskRepository.findByTitle(title);
                if (!task) {
                    throw new http_exception_1.ConflictException(`Task with Title: ${title} not found`);
                }
                return task;
            }
            catch (error) {
                throw error;
            }
        });
    }
    getTaskBySectionId(id) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const task = yield this.taskRepository.findTaskBySectionId(id);
                if (!task) {
                    throw new http_exception_1.ConflictException(`Task not found`);
                }
                return task;
            }
            catch (error) {
                throw error;
            }
        });
    }
    createTask(sectionId, projectId, workspaceId, userId, taskData) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskRepository.getConnection();
            try {
                yield connection.beginTransaction();
                let subtaskLevel = 0;
                if (taskData.parent_task_id) {
                    const parentTask = yield this.taskRepository.findById(taskData.parent_task_id, connection);
                    if (!parentTask) {
                        throw new Error("Parent task not found");
                    }
                    if (parentTask.project_id !== projectId) {
                        throw new Error("Parent task must belong to the same project");
                    }
                    if (parentTask.subtask_level >= 3) {
                        throw new Error("Maximum subtask depth reached");
                    }
                    subtaskLevel = parentTask.subtask_level + 1;
                }
                const task = yield this.taskRepository.create(Object.assign({ section_id: sectionId, project_id: projectId, workspace_id: workspaceId, user_id: userId, subtask_level: subtaskLevel }, taskData), connection);
                yield connection.commit();
                return task;
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
    updateTask(taskId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            if (data.title) {
                const existing = yield this.taskRepository.findByTitle(data.title);
                if (existing) {
                    throw new http_exception_1.ConflictException(`Task Title: "${data.title}" is already taken. Please choose a different Title.`);
                }
            }
            const connection = yield this.taskRepository.getConnection();
            try {
                yield connection.beginTransaction();
                const task = yield this.taskRepository.update(taskId, data, connection);
                yield connection.commit();
                if (!task) {
                    throw new http_exception_1.ConflictException(`Task not found`);
                }
                return task;
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
    deleteTask(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskRepository.getConnection();
            try {
                yield connection.beginTransaction();
                const deleted = yield this.taskRepository.delete(taskId);
                yield connection.commit();
                if (!deleted) {
                    throw new http_exception_1.ConflictException(`Task not deleted`);
                }
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
}
exports.default = TaskService;
class TaskAssigneeService {
    constructor() {
        this.taskAssigneeRepository = new tasks_repository_1.TaskAssigneeRepository();
    }
    assignUser(taskId, userId, assignedBy) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskAssigneeRepository.getConnection();
            try {
                yield connection.beginTransaction();
                const existing = yield this.taskAssigneeRepository.findByTaskAndUser(taskId, userId);
                if (existing) {
                    throw new Error("User is already assigned to this task");
                }
                const assignee = yield this.taskAssigneeRepository.assignUser(taskId, userId, assignedBy);
                if (!assignee) {
                    throw new Error("Failed to assign user");
                }
                yield connection.commit();
                return assignee;
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
    getAssigneesByTaskId(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                return yield this.taskAssigneeRepository.getAssigneesByTaskId(taskId);
            }
            catch (error) {
                throw error;
            }
        });
    }
    removeAssignee(taskId, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskAssigneeRepository.getConnection();
            try {
                yield connection.beginTransaction();
                const removed = yield this.taskAssigneeRepository.removeAssignee(taskId, userId);
                if (!removed) {
                    throw new Error("Assignee not found");
                }
                yield connection.commit();
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
}
exports.TaskAssigneeService = TaskAssigneeService;
class TaskDependencyService {
    constructor() {
        this.taskDependencyRepository = new tasks_repository_1.TaskDependencyRepository();
    }
    createDependency(blockingTaskId, dependentTaskId, dependencyTypeId) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskDependencyRepository.getConnection();
            try {
                yield connection.beginTransaction();
                if (blockingTaskId === dependentTaskId) {
                    throw new Error("Task cannot depend on itself");
                }
                const existing = yield this.taskDependencyRepository.findDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection);
                if (existing) {
                    throw new Error("Dependency already exists");
                }
                const dependency = yield this.taskDependencyRepository.createDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection);
                if (!dependency) {
                    throw new Error("Failed to create dependency");
                }
                yield connection.commit();
                return dependency;
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
    getDependenciesByTaskId(taskId) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.taskDependencyRepository.getDependenciesByTaskId(taskId);
        });
    }
    removeDependency(blockingTaskId, dependentTaskId, dependencyTypeId) {
        return __awaiter(this, void 0, void 0, function* () {
            const connection = yield this.taskDependencyRepository.getConnection();
            try {
                yield connection.beginTransaction();
                const removed = yield this.taskDependencyRepository
                    .removeDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection);
                if (!removed) {
                    throw new Error("Dependency not found");
                }
                yield connection.commit();
            }
            catch (error) {
                yield connection.rollback();
                throw error;
            }
            finally {
                connection.release();
            }
        });
    }
}
exports.TaskDependencyService = TaskDependencyService;
