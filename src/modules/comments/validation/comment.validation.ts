import Joi from "joi";

export class CommentValidator {
    static createComment = Joi.object({
        body_markdown: Joi.string()
            .trim()
            .max(5000)
            .required(),

        mentioned_user_id: Joi.number()
            .integer()
            .positive()
            .optional()
    });

    static updateComment = Joi.object({
        body_markdown: Joi.string()
            .trim()
            .max(5000)
            .required(),

        mentioned_user_id: Joi.number()
            .integer()
            .positive()
            .optional()
    });
}