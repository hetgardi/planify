import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { DashboardViewController } from "../controllers/dashboard-view.controller";

export class DashboardViewRoutes implements Routes {
  path = "/dashboard";
  router = Router();
  controller = new DashboardViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", this.controller.dashboard);
    this.router.get("/kanban", this.controller.kanban);
    this.router.get("/calender", this.controller.calender);
    this.router.get("/gantt-chart", this.controller.ganttChart);
  }
}
