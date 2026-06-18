import Joi from "joi";

export class ProjectValidator {
    static CreateProject = Joi.object({
        workspace_id: Joi.number()
            .integer()
            .positive()
            .required(),

        user_id: Joi.number()
            .integer()
            .positive()
            .required(),

        name: Joi.string()
            .trim()
            .max(200)
            .required(),

        description: Joi.string()
            .trim()
            .max(500)
            .optional(),
        
        template_type_id: Joi.number()
            .integer()
            .positive()
            .required(),

        visibility_type_id: Joi.number()
            .integer()
            .positive()
            .required(),

        start_data: Joi.date()
            .optional(),

        end_date: Joi.date()
            .optional()
    });

    static UpdateProject = Joi.object({
        name: Joi.string()
            .trim()
            .max(200)
            .optional(),

        description: Joi.string()
            .trim()
            .max(500)
            .optional(),

        template_type_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        visibility_type_id: Joi.number()
            .integer()
            .positive()
            .optional(),
        
        status_id: Joi.number()
            .integer()
            .positive()
            .optional(),

        start_date: Joi.date()
            .optional(),

        end_date: Joi.date()
            .optional()
    })
}