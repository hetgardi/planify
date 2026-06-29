import { Request, Response } from "express";

export class GanttViewController {
  /**
   * Renders the Gantt chart page for a given project.
   * Route: GET /dashboard/workspaces/:workspaceId/projects/:projectId/gantt
   *
   * The view (gantt/board.ejs) bootstraps itself by calling
   *   GET /api/gantt/projects/:projectId
   * on page load and rendering the timeline entirely client-side.
   */
  ganttBoard = (req: Request, res: Response): void => {
    res.render("gantt/board", {
      heading: "Gantt Chart",
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
