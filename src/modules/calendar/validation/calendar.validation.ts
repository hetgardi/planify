import Joi from "joi";

export const CalendarValidator = {
  /**
   * GET /api/calendar/projects/:projectId
   * Validates route param.
   */
  GetBoard: Joi.object({
    projectId: Joi.number().integer().positive().required(),
  }),

  /**
   * PATCH /api/calendar/tasks/:taskId
   * At least one field must be present.
   * Dates must be ISO strings (YYYY-MM-DD).
   */
  UpdateTask: Joi.object({
    start_date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .allow(null)
      .optional()
      .messages({
        "string.pattern.base": "start_date must be a date in YYYY-MM-DD format",
      }),
    due_date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .allow(null)
      .optional()
      .messages({
        "string.pattern.base": "due_date must be a date in YYYY-MM-DD format",
      }),
    progress_pct: Joi.number().min(0).max(100).optional(),
    status_id: Joi.number().integer().positive().optional(),
    priority_id: Joi.number().integer().positive().optional(),
    title: Joi.string().min(1).max(500).optional(),
    estimated_hours: Joi.number().min(0).allow(null).optional(),
    section_id: Joi.number().integer().positive().allow(null).optional(),
  }).min(1),

  /**
   * Route param for task-level operations.
   */
  TaskParam: Joi.object({
    taskId: Joi.number().integer().positive().required(),
  }),
};
