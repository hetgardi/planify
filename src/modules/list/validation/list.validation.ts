import Joi from "joi";

export const ListValidator = {
  /**
   * GET /api/list/projects/:projectId
   * Validates route param.
   */
  GetBoard: Joi.object({
    projectId: Joi.number().integer().positive().required(),
  }),

  /**
   * POST /api/list/projects/:projectId/tasks
   * Creates a new task from the inline "+ Add task" row.
   */
  CreateTask: Joi.object({
    title: Joi.string().min(1).max(500).required(),
    section_id: Joi.number().integer().positive().allow(null).optional(),
    status_id: Joi.number().integer().positive().optional(),
    priority_id: Joi.number().integer().positive().optional(),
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
    estimated_hours: Joi.number().min(0).allow(null).optional(),
  }),

  /**
   * PATCH /api/list/tasks/:taskId
   * At least one field must be present (inline cell edit / detail panel save).
   */
  UpdateTask: Joi.object({
    title: Joi.string().min(1).max(500).optional(),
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
    estimated_hours: Joi.number().min(0).allow(null).optional(),
    section_id: Joi.number().integer().positive().allow(null).optional(),
    story_points: Joi.number().min(0).allow(null).optional(),
  }).min(1),

  /**
   * PATCH /api/list/tasks/:taskId/reorder
   * Drag-and-drop row reorder within or across section groups.
   */
  ReorderTask: Joi.object({
    section_id: Joi.number().integer().positive().allow(null).required(),
    display_order: Joi.number().integer().min(0).required(),
  }),

  /**
   * Route param for task-level operations.
   */
  TaskParam: Joi.object({
    taskId: Joi.number().integer().positive().required(),
  }),
};
