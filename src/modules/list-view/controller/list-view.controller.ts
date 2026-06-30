import { Request, Response } from "express";

export class ListViewController {
  /**
   * Renders the List page for a given project.
   * Route: GET /dashboard/workspaces/:workspaceId/projects/:projectId/list
   *
   * The view (list/board.ejs) bootstraps itself by calling
   *   GET /api/list/projects/:projectId
   * on page load and rendering the grouped table entirely client-side.
   */
  listBoard = (req: Request, res: Response): void => {
    res.render("list/board", {
      heading: "List",
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
