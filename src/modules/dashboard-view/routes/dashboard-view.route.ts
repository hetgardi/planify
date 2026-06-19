import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { DashboardViewController } from "../controllers/dashboard-view.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";

export class DashboardViewRoutes implements Routes {
  path = "/dashboard";
  router = Router();
  controller = new DashboardViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", AuthMiddleware.authenticateAccessToken(), this.controller.dashboard);
    this.router.get("/kanban", AuthMiddleware.authenticateAccessToken(), this.controller.kanban);
    this.router.get("/calender", AuthMiddleware.authenticateAccessToken(), this.controller.calender);
    this.router.get("/gantt-chart", AuthMiddleware.authenticateAccessToken(), this.controller.ganttChart);
  }
}
