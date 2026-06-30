import { Request, Response } from "express";

export class BurndownViewController {
  /**
   * Renders the Burndown/Burnup chart page for a given project.
   * Route: GET /dashboard/workspaces/:workspaceId/projects/:projectId/burndown
   *
   * The view (burndown/board.ejs) bootstraps itself by calling
   *   GET /api/burndown/projects/:projectId
   * on page load and rendering the chart entirely client-side.
   */
  burndownBoard = (req: Request, res: Response): void => {
    res.render("burndown/board", {
      heading: "Burndown & Burnup Chart",
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
