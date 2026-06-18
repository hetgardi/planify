import { Request, Response } from "express";

export class DashboardViewController {
  dashboard = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Dashboard",
      content: "dashboard/dashboard",
      pageKey: "dashboard",
      pageScripts: ["/public/js/dashboard.js"],
      user: req.user,
    });
  };

  kanban = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Kanban",
      content: "dashboard/kanban",
      pageKey: "dashboard-kanban",
      pageScripts: ["/public/js/dashboard.js"],
      user: req.user,
    });
  };

  calender = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Calender",
      content: "dashboard/calender",
      pageKey: "dashboard-calendar",
      pageScripts: ["/public/js/dashboard.js"],
      user: req.user,
    });
  };

  ganttChart = (req: Request, res: Response) => {
    res.render("partials/index", {
      heading: "Gantt CHart",
      content: "dashboard/gantt-chart",
      pageKey: "dashboard-gantt",
      pageScripts: ["/public/js/dashboard.js"],
      user: req.user,
    });
  };
}
