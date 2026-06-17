import Joi from "joi";

export class CommentValidator {
    static createComment = Joi.object({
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