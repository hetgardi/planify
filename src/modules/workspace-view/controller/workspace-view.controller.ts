import { Request, Response } from "express";

export class WorkspaceViewController {
  workspace = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Workspace",
      content: "workspaces/index",
      pageKey: "workspaces-index",
      pageScripts: ["/public/js/workspaces.js"],
      user: req.user,
    });
  };

  createWorkspace = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Create workspace",
      content: "workspaces/create",
      pageKey: "workspaces-create",
      pageScripts: ["/public/js/workspaces.js"],
      user: req.user,
    });
  };

  pendingInvitations = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Pending invitations",
      content: "workspaces/pending",
      pageKey: "workspaces-pending",
      pageScripts: ["/public/js/workspaces.js"],
      user: req.user,
    });
  };

  workspaceDetails = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Workspace details",
      content: "workspaces/detail",
      pageKey: "workspaces-detail",
      pageScripts: ["/public/js/workspaces.js"],
      user: req.user,
      workspaceId: Number(req.params.id),
    });
  };
}
