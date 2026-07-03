import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ListController } from "../controller/list.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { ListValidator } from "../validation/list.validation";

export class ListRoutes implements Routes {
  public path: string = "/api/list";
  public router: Router = Router();

  private controller = new ListController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /api/list/projects/:projectId
     * Returns the full List board (sections, tasks, task_count).
     */
    this.router.get(
      "/projects/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ListValidator.GetBoard, "params"),
      this.controller.getBoard
    );

    /**
     * POST /api/list/projects/:projectId/tasks
     * Create a task from the inline "+ Add task" row.
     * Body: { title, section_id?, status_id?, priority_id?, start_date?, due_date?, estimated_hours? }
     */
    this.router.post(
      "/projects/:projectId/tasks",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ListValidator.GetBoard, "params"),
      ValidationMiddleware.validate(ListValidator.CreateTask, "body"),
      this.controller.createTask
    );

    /**
     * PATCH /api/list/tasks/:taskId
     * Update task from the List view (inline cell edit, detail panel save).
     * Body: { title?, start_date?, due_date?, progress_pct?, status_id?, priority_id?, estimated_hours?, section_id?, story_points? }
     */
    this.router.patch(
      "/tasks/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ListValidator.TaskParam, "params"),
      ValidationMiddleware.validate(ListValidator.UpdateTask, "body"),
      this.controller.updateTask
    );

    /**
     * PATCH /api/list/tasks/:taskId/reorder
     * Move a row to a new section group / position (drag handle reorder).
     * Body: { section_id, position }
     */
    this.router.patch(
      "/tasks/:taskId/reorder",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ListValidator.TaskParam, "params"),
      ValidationMiddleware.validate(ListValidator.ReorderTask, "body"),
      this.controller.reorderTask
    );

    /**
     * DELETE /api/list/tasks/:taskId
     * Soft-delete a task from the row's overflow menu.
     * 
     */
    this.router.delete(
      "/tasks/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(ListValidator.TaskParam, "params"),
      this.controller.deleteTask
    );
  }
}
