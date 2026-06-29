import { Request, Response } from "express";

export class TaskViewController {
  tasks = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Tasks",
      content: "tasks/index",
      pageKey: "tasks-index",
      pageScripts: ["/public/js/task.js"],
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
    });
  };

  taskDetails = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Task Details",
      content: "tasks/index",
      pageKey: "tasks-detail",
      pageScripts: ["/public/js/task.js"],
      user: req.user,
      workspaceId: Number(req.params.workspaceId),
      projectId: Number(req.params.projectId),
      taskId: Number(req.params.taskId),
    });
  };
}
