import Joi from "joi";

export class TaskValidator {
    // static Task = Joi.object({
    //     id: Joi.number().integer().positive(),

    //     workspace_id: Joi.number().integer().positive().required(),

    //     project_id: Joi.number().integer().positive().required(),

    //     section_id: Joi.number().integer().positive().allow(null),

    //     parent_task_id: Joi.number().integer().positive().allow(null),

    //     title: Joi.string().max(255).required(),

    //     description: Joi.string().allow(null, ""),
        
    //     task_type: Joi.string().valid("Finish-Finish", "Finish-Start", "Start-Finish", "Start-Start").required(),
        
    //     task_priority_id: Joi.number().integer().positive().required(),
        
    //     estimated_hours: Joi.number().min(0).required(),
        
    //     actual_hours: Joi.number().min(0).required(),
        
    //     start_date: Joi.date().allow(null),
        
    //     due_date: Joi.date().allow(null),
        
    //     completed_at: Joi.date().allow(null),
        
    //     created_by: Joi.number().integer().positive().allow(null),
        
    //     created_at: Joi.date(),
        
    //     updated_at: Joi.date(),
        
    //     deleted_at: Joi.date().allow(null)
    // });

    static CreateTask = Joi.object({
        title: Joi.string()
            .max(255)
            .required(),

        description: Joi.string()
            .allow("", null),

        section_id: Joi.number()
            .integer()
            .positive(),

        parent_task_id: Joi.number()
            .integer()
            .positive(),

        task_type: Joi.string()
            .valid(
                "Finish-Finish",
                "Finish-Start",
                "Start-Finish",
                "Start-Start"
            )
            .default("Start-Start"),

        task_priority_id: Joi.number()
            .integer()
            .positive()
            .required(),

        estimated_hours: Joi.number()
            .min(0)
            .default(0),

        actual_hours: Joi.number()
            .min(0)
            .default(0),

        start_date: Joi.date(),

        due_date: Joi.date()
    });

    static UpdateTask = Joi.object({
        title: Joi.string()
            .max(255),

        description: Joi.string()
            .allow("", null),

        section_id: Joi.number()
            .integer()
            .positive()
            .allow(null),

        parent_task_id: Joi.number()
            .integer()
            .positive()
            .allow(null),

        task_type: Joi.string()
            .valid(
                "Finish-Finish",
                "Finish-Start",
                "Start-Finish",
                "Start-Start"
            ),

        task_priority_id: Joi.number()
            .integer()
            .positive(),

        estimated_hours: Joi.number()
            .min(0),

        actual_hours: Joi.number()
            .min(0),

        start_date: Joi.date()
            .allow(null),

        due_date: Joi.date()
            .allow(null),

        completed_at: Joi.date()
            .allow(null)

    }).min(1) // At least one field must be provided
}


export class TaskAssigneeValidator {

    static taskAssignee = Joi.object({ 
        user_id: Joi.number()
        .integer()
        .positive()
        .required()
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
        .required()
    })
}