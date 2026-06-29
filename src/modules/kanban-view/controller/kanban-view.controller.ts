import { Request, Response } from "express";

export class KanbanViewController {
  /**
   * Renders the full Kanban board page for a given project.
   * Route: GET /dashboard/workspaces/:workspaceId/projects/:projectId/kanban
   */
  kanbanBoard = (req: Request, res: Response): void => {
    res.render("kanban/board", {
      heading: "Kanban Board",
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
