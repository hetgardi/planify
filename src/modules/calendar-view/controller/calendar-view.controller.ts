import { Request, Response } from "express";

export class CalendarViewController {
  /**
   * Renders the Calendar page for a given project.
   * Route: GET /dashboard/workspaces/:workspaceId/projects/:projectId/calendar
   *
   * The view (calendar/board.ejs) bootstraps itself by calling
   *   GET /api/calendar/projects/:projectId
   * on page load and rendering the month grid entirely client-side.
   */
  calendarBoard = (req: Request, res: Response): void => {
    res.render("calendar/board", {
      heading: "Calendar",
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
