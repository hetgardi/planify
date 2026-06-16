import Joi from "joi";

export class CommentValidation {
    static createComment = Joi.object({
        task_id: Joi.number()
            .integer()
            .positive()
            .required(),

        user_id: Joi.number()
            .integer()
            .positive()
            .required(),

        body_markdown: Joi.string()
            .trim()
            .max(5000)
            .required()
    })

    static updateComment = Joi.object({
        body_markdown: Joi.string()
            .trim()
            .max(5000)
            .required()
    })
}