import { Request, Response } from "express";

export class DashboardViewController {
  dashboard = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Dashboard",
      content: "../dashboard/dashboard",
    });
  };

  kanban = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Kanban",
      content: "../dashboard/kanban",
    });
  };

  calender = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Calender",
      content: "../dashboard/calender",
    });
  };

  ganttChart = (req: Request, res: Response) => {
    res.render("./partials/index", {
      heading: "Gantt CHart",
      content: "../dashboard/gantt-chart",
    });
  };
}
