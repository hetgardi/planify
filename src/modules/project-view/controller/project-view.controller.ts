import { Request, Response } from "express";

export class ProjectViewController {
  project = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Project",
      content: "projects/index",
      pageKey: "projects-index",
      pageScripts: ["/public/js/projects.js"],
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
    });
  };

  createProject = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Create project",
      content: "projects/create",
      pageKey: "projects-create",
      pageScripts: ["/public/js/projects.js"],
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
    });
  };

  projectDetails = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Project board",
      content: "projects/detail",
      pageKey: "projects-detail",
      pageScripts: ["/public/js/projects.js"],
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };
}
