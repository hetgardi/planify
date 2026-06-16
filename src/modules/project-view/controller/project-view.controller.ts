import { Request, Response } from "express";

export class ProjectViewController {
  project = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Project",
      content: "../projects/index",
      userId: 2,
    });
  };
}
