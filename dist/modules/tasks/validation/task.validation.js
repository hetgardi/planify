"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskDependencyValidator = exports.TaskAssigneeValidator = exports.TaskValidator = void 0;
const joi_1 = __importDefault(require("joi"));
class TaskValidator {
}
exports.TaskValidator = TaskValidator;
TaskValidator.CreateTask = joi_1.default.object({
    title: joi_1.default.string()
        .trim()
        .max(500)
        .required(),
    description_md: joi_1.default.string()
        .allow("")
        .optional(),
    section_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    sprint_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    parent_task_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    task_type_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    priority_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    status_id: joi_1.default.number()
        .integer()
        .positive()
        .optional(),
    story_points: joi_1.default.number()
        .integer()
        .min(0)
        .max(255)
        .optional(),
    start_date: joi_1.default.date()
        .optional(),
    due_date: joi_1.default.date()
        .optional(),
    estimated_hours: joi_1.default.number()
        .integer()
        .min(0)
        .max(32767)
        .optional()
});
TaskValidator.UpdateTask = joi_1.default.object({
    title: joi_1.default.string()
        .trim()
        .max(500),
    description_md: joi_1.default.string()
        .allow("", null),
    section_id: joi_1.default.number()
        .integer()
        .positive()
        .allow(null),
    sprint_id: joi_1.default.number()
        .integer()
        .positive()
        .allow(null),
    parent_task_id: joi_1.default.number()
        .integer()
        .positive()
        .allow(null),
    task_type_id: joi_1.default.number()
        .integer()
        .positive(),
    priority_id: joi_1.default.number()
        .integer()
        .positive(),
    status_id: joi_1.default.number()
        .integer()
        .positive(),
    story_points: joi_1.default.number()
        .integer()
        .min(0)
        .max(255)
        .allow(null),
    start_date: joi_1.default.date()
        .allow(null),
    due_date: joi_1.default.date()
        .allow(null),
    completed_at: joi_1.default.date()
        .allow(null),
    estimated_hours: joi_1.default.number()
        .integer()
        .min(0)
        .max(32767)
        .allow(null),
    logged_hours: joi_1.default.number()
        .integer()
        .min(0)
        .max(32767),
    progress_pct: joi_1.default.number()
        .min(0)
        .max(100),
    is_archived: joi_1.default.boolean()
}).min(1); // At least one field must be provided
class TaskAssigneeValidator {
}
exports.TaskAssigneeValidator = TaskAssigneeValidator;
TaskAssigneeValidator.taskAssignee = joi_1.default.object({
    task_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    user_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    assigned_by: joi_1.default.number()
        .integer()
        .positive()
        .required()
});
class TaskDependencyValidator {
}
exports.TaskDependencyValidator = TaskDependencyValidator;
TaskDependencyValidator.createDependency = joi_1.default.object({
    blocking_task_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    dependent_task_id: joi_1.default.number()
        .integer()
        .positive()
        .required(),
    dependency_type_id: joi_1.default.number()
        .integer()
        .positive()
        .required()
});
