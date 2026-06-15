import { Request, Response } from "express";

export class WorkspaceViewController {
  workspace = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Workspace",
      content: "../workspaces/index",
      userId: 2,
    });
  };

  createWorkspace = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Workspace",
      content: "../workspaces/create",
    });
  };
}
