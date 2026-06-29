import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { KanbanController } from "../controller/kanban.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { KanbanValidator } from "../validation/kanban.validation";

export class KanbanRoutes implements Routes {
  public path: string = "/api/kanban";
  public router: Router = Router();

  private controller = new KanbanController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /api/kanban/projects/:projectId
     * ─ Returns the full Kanban board for the project
     */
    this.router.get(
      "/projects/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(KanbanValidator.GetBoard, "params"),
      this.controller.getBoard
    );

    /**
     * PATCH /api/kanban/tasks/:taskId/move
     * ─ Move a task to another column / change status
     * Body: { new_section_id: number|null, new_status_id?: number }
     */
    this.router.patch(
      "/tasks/:taskId/move",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(KanbanValidator.MoveTask),
      this.controller.moveTask
    );

    /**
     * PATCH /api/kanban/tasks/:taskId
     * ─ Inline-edit a task card (title, priority, status, due date, …)
     */
    this.router.patch(
      "/tasks/:taskId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(KanbanValidator.UpdateTask),
      this.controller.updateTask
    );

    /**
     * PATCH /api/kanban/projects/:projectId/sections/reorder
     * ─ Bulk-reorder sections (column drag-and-drop)
     * Body: { sections: [{ id, display_order }] }
     */
    this.router.patch(
      "/projects/:projectId/sections/reorder",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(KanbanValidator.ReorderSections),
      this.controller.reorderSections
    );
  }
}
