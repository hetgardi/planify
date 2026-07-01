import Joi from "joi";

export class WorkspaceValidator {
  static CreateWorkspace = Joi.object({
    name: Joi.string()
      .trim()
      .max(120)
      .required(),

    description: Joi.string()
      .trim()
      .max(1000)
      .allow("", null)
      .optional(),

    plan_id: Joi.number()
      .integer()
      .positive()
      .optional()
  });

  static UpdateWorkspace = Joi.object({
    name: Joi.string()
      .trim()
      .max(120)
      .optional(),

    description: Joi.string()
      .trim()
      .max(1000)
      .allow("", null)
      .optional(),

    plan_id: Joi.number()
      .integer()
      .positive()
      .optional()
  }).min(1);

  static InviteToWorkspace = Joi.object({
    email: Joi.string()
      .trim()
      .email()
      .required(),

    role_id: Joi.number()
      .integer()
      .positive()
      .required()
  });

  static CreateRolePermissions = Joi.object({
    name: Joi.string()
      .trim()
      .required(),

    permission: Joi.array()
      .items(Joi.string().trim())
      .required()
  });
}
