import Joi from "joi";

export class TaskValidator {
    static CreateTask = Joi.object({
        title: Joi.string()
            .trim()
            .max(500)
            .required(),

        description_md: Joi.string()
            .allow("")
            .optional(),

        section_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        sprint_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        parent_task_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        task_type_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        priority_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        status_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        story_points: Joi.number()
            .integer()
            .min(0)
            .max(255)
            .allow(null)
            .optional(),

        subtask_level: Joi.number()
            .integer()
            .min(0)
            .optional(),

        start_date: Joi.date()
            .allow(null)
            .optional(),

        due_date: Joi.date()
            .allow(null)
            .optional(),

        estimated_hours: Joi.number()
            .integer()
            .min(0)
            .max(32767)
            .allow(null)
            .optional()
    });

    static UpdateTask = Joi.object({
        title: Joi.string()
            .trim()
            .max(500),

        description_md: Joi.string()
            .allow("", null),

        section_id: Joi.number()
            .integer()
            .positive()
            .allow(null),

        sprint_id: Joi.number()
            .integer()
            .positive()
            .allow(null),

        parent_task_id: Joi.number()
            .integer()
            .positive()
            .allow(null),

        task_type_id: Joi.number()
            .integer()
            .positive(),

        priority_id: Joi.number()
            .integer()
            .positive(),

        status_id: Joi.number()
            .integer()
            .positive(),

        story_points: Joi.number()
            .integer()
            .min(0)
            .max(255)
            .allow(null),
        
        subtask_level: Joi.number()
            .integer()
            .min(0)
            .optional(),

        start_date: Joi.date()
            .allow(null),

        due_date: Joi.date()
            .allow(null),

        completed_at: Joi.date()
            .allow(null),

        estimated_hours: Joi.number()
            .integer()
            .min(0)
            .max(32767)
            .allow(null),

        logged_hours: Joi.number()
            .integer()
            .min(0)
            .max(32767),

        progress_pct: Joi.number()
            .min(0)
            .max(100),

        is_archived: Joi.boolean()

    }).min(1) // At least one field must be provided

    static GetTaskById = Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
    });

    static GetTaskBySectionId = Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
    });

    static GetTaskByProjectId = Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
    });

    static DeleteTask = Joi.object({
        id: Joi.number()
            .integer()
            .positive()
            .required()
    });
}


export class TaskAssigneeValidator {

    static taskAssignee = Joi.object({ 
        // task_id: Joi.number()
        //     .integer()
        //     .positive()
        //     .required(),

        user_id: Joi.number()
            .integer()
            .positive()
            .required(),
        
        // assigned_by: Joi.number()
        //     .integer()
        //     .positive()
        //     .required()
    });
}

export class TaskDependencyValidator {
    static createDependency = Joi.object({
        blocking_task_id: Joi.number()
            .integer()
            .positive()
            .required(),

        dependent_task_id: Joi.number()
            .integer()
            .positive()
            .required(),
        
        dependency_type_id: Joi.number() 
            .integer()
            .positive()
            .required() 
    })
}
