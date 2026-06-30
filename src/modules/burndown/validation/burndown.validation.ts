import Joi from "joi";

export const BurndownValidator = {
  /**
   * GET /api/burndown/projects/:projectId
   * Validates route param.
   */
  GetBoard: Joi.object({
    projectId: Joi.number().integer().positive().required(),
  }),

  /**
   * Query string validation: ?metric=story_points|task_count|hours
   */
  GetBoardQuery: Joi.object({
    metric: Joi.string()
      .valid("story_points", "task_count", "hours")
      .optional(),
  }),
};
