import Joi from "joi";

export class SectionValidation {
    static createSection = Joi.object({
        project_id: Joi.number()
            .integer()
            .positive()
            .required(),

        workspace_id: Joi.number()
            .integer()
            .positive()
            .required(),

        name: Joi.string()
            .trim()
            .max(100)
            .required(),

        display_order: Joi.number()
            .integer()
            .positive()
            .optional(),
        
        color: Joi.string()
            .trim()
            .max(7)
            .optional()
    })

    static updateSection = Joi.object({
        name: Joi.string()
            .trim()
            .max(100)
            .optional(),

        display_order: Joi.number()
            .integer()
            .positive()
            .optional(),
        
        color: Joi.string()
            .trim()
            .max(7)
            .optional()
    })
}