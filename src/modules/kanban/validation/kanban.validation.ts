import Joi from "joi";

export const KanbanValidator = {
  /**
   * PATCH /api/kanban/tasks/:taskId/move
   * Validates the body for moving a task between columns.
   */
  MoveTask: Joi.object({
    new_section_id: Joi.number().integer().positive().allow(null).required(),
    new_status_id: Joi.number().integer().positive().optional(),
    new_priority_id: Joi.number().integer().positive().optional(),
  }),

  /**
   * PATCH /api/kanban/tasks/:taskId
   * Validates the body for inline-editing a task card.
   * At least one field must be present.
   */
  UpdateTask: Joi.object({
    title: Joi.string().min(1).max(500).optional(),
    description_md: Joi.string().allow(null, "").optional(),
    section_id: Joi.number().integer().positive().allow(null).optional(),
    status_id: Joi.number().integer().positive().optional(),
    priority_id: Joi.number().integer().positive().optional(),
    task_type_id: Joi.number().integer().positive().optional(),
    due_date: Joi.date().iso().allow(null).optional(),
    start_date: Joi.date().iso().allow(null).optional(),
    story_points: Joi.number().integer().min(0).allow(null).optional(),
    estimated_hours: Joi.number().integer().min(0).allow(null).optional(),
    progress_pct: Joi.number().min(0).max(100).optional(),
  }).min(1),

  /**
   * PATCH /api/kanban/projects/:projectId/sections/reorder
   * Validates the sections reorder payload.
   */
  ReorderSections: Joi.object({
    sections: Joi.array()
      .items(
        Joi.object({
          id: Joi.number().integer().positive().required(),
          display_order: Joi.number().integer().min(0).required(),
        })
      )
      .min(1)
      .required(),
  }),

  /**
   * GET /api/kanban/projects/:projectId
   * Validates the route param.
   */
  GetBoard: Joi.object({
    projectId: Joi.number().integer().positive().required(),
  }),
};
