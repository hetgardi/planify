"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskDependencyRepository = exports.TaskAssigneeRepository = void 0;
const client_1 = __importDefault(require("../../../database/mysql/client"));
class TaskRepository {
    constructor() {
        this.pool = client_1.default;
    }
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    //Get Project by section id
    findProjectBySectionId(sectionId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT * FROM sections where id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [sectionId]);
            if (rows.length === 0) {
                return null;
            }
            return rows[0];
        });
    }
    //Get workspace by project id
    findWorkspaceByProjectId(projectId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT * FROM projects where id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [projectId]);
            if (rows.length === 0) {
                return null;
            }
            return rows[0];
        });
    }
    //Create a new Task
    create(data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            const query = `
            INSERT INTO tasks (
                workspace_id,
                project_id,
                user_id,
                section_id,
                parent_task_id,
                title,
                description_md,
                task_type_id,
                priority_id,
                estimated_hours,
                start_date,
                due_date,
                subtask_level
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
            const values = [
                data.workspace_id,
                data.project_id,
                data.user_id,
                (_a = data.section_id) !== null && _a !== void 0 ? _a : null,
                (_b = data.parent_task_id) !== null && _b !== void 0 ? _b : null,
                data.title,
                (_c = data.description_md) !== null && _c !== void 0 ? _c : null,
                (_d = data.task_type_id) !== null && _d !== void 0 ? _d : "Start-Start",
                data.priority_id,
                (_e = data.estimated_hours) !== null && _e !== void 0 ? _e : 40,
                (_f = data.start_date) !== null && _f !== void 0 ? _f : null,
                (_g = data.due_date) !== null && _g !== void 0 ? _g : null,
                (_h = data.subtask_level) !== null && _h !== void 0 ? _h : 0
            ];
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, values);
            const task = yield this.findById(result.insertId, connection);
            return task;
        });
    }
    //Find a task by id
    findById(id, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM tasks
            WHERE id = ? AND deleted_at IS NULL
            LIMIT 1
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [id]);
            if (rows.length === 0) {
                return null;
            }
            return rows[0];
        });
    }
    //Find task by title
    findByTitle(title, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT * FROM tasks WHERE title = ? AND deleted_at IS NULL
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [title]);
            if (rows.length === 0) {
                return null;
            }
            return rows[0];
        });
    }
    //Find task by project_id
    findTaskBySectionId(projectId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM tasks
            WHERE section_id = ?
              AND deleted_at IS NULL
            ORDER BY created_at DESC
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [projectId]);
            return rows;
        });
    }
    //Delete task by id
    delete(id, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
        UPDATE tasks
        SET deleted_at = NOW()
        WHERE id = ?
          AND deleted_at IS NULL
    `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [id]);
            return result.affectedRows > 0;
        });
    }
    //Update task by id
    update(id, data, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const fields = [];
            const values = [];
            Object.entries(data).forEach(([key, value]) => {
                if (value !== undefined) {
                    fields.push(`${key} = ?`);
                    values.push(value);
                }
            });
            if (fields.length === 0) {
                throw new Error("No fields provided for update");
            }
            const query = `
            UPDATE tasks
            SET ${fields.join(", ")}
            WHERE id = ?
              AND deleted_at IS NULL
        `;
            values.push(id);
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            yield runner.query(query, values);
            return yield this.findById(id, connection);
        });
    }
}
exports.default = TaskRepository;
class TaskAssigneeRepository {
    constructor() {
        this.pool = client_1.default;
    }
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    findByAsigneeId(asigneeId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT * FROM task_assignees WHERE id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [asigneeId]);
            return result[0];
        });
    }
    assignUser(taskId, userId, assignedBy, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            INSERT INTO task_assignees (
                task_id,
                user_id,
                assigned_by
            )
            VALUES (?, ?, ?)
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [row] = yield runner.query(query, [
                taskId,
                userId,
                assignedBy
            ]);
            return yield this.findByAsigneeId(row.insertId, connection);
        });
    }
    getAssigneesByTaskId(taskId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM task_assignees
            WHERE task_id = ?
              AND deleted_at IS NULL
            ORDER BY assigned_at ASC
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [taskId]);
            return rows;
        });
    }
    findByTaskAndUser(taskId, userId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM task_assignees
            WHERE task_id = ?
              AND user_id = ?
              AND deleted_at IS NULL
            LIMIT 1
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [taskId, userId]);
            return result[0];
        });
    }
    removeAssignee(taskId, userId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            UPDATE task_assignees
            SET deleted_at = NOW()
            WHERE task_id = ?
              AND user_id = ?
              AND deleted_at IS NULL
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [
                taskId,
                userId
            ]);
            return result.affectedRows > 0;
        });
    }
}
exports.TaskAssigneeRepository = TaskAssigneeRepository;
class TaskDependencyRepository {
    constructor() {
        this.pool = client_1.default;
    }
    getConnection() {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.pool.getConnection();
        });
    }
    findByDependencyId(dependencyId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM task_dependencies
            WHERE id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [dependencyId]);
            return rows[0];
        });
    }
    createDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            INSERT INTO task_dependencies (
                blocking_task_id,
                dependent_task_id,
                dependency_type_id
            )
            VALUES (?, ?, ?)
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [
                blockingTaskId,
                dependentTaskId,
                dependencyTypeId
            ]);
            return yield this.findByDependencyId(result.insertId, connection);
        });
    }
    getDependenciesByTaskId(taskId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM task_dependencies
            WHERE 
                blocking_task_id = ?
                OR dependent_task_id = ?
            
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [
                taskId,
                taskId
            ]);
            return rows;
        });
    }
    findDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            SELECT *
            FROM task_dependencies
            WHERE blocking_task_id = ?
              , dependent_task_id = ?
              AND dependency_type_id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [rows] = yield runner.query(query, [
                blockingTaskId,
                dependentTaskId,
                dependencyTypeId
            ]);
            return rows[0];
        });
    }
    removeDependency(blockingTaskId, dependentTaskId, dependencyTypeId, connection) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
            DELETE FROM task_dependencies
            WHERE blocking_task_id = ?
              , dependent_task_id = ? 
              AND dependency_type_id = ?
        `;
            const runner = connection !== null && connection !== void 0 ? connection : this.pool;
            const [result] = yield runner.query(query, [
                blockingTaskId,
                dependentTaskId,
                dependencyTypeId
            ]);
            return result.affectedRows > 0;
        });
    }
}
exports.TaskDependencyRepository = TaskDependencyRepository;
