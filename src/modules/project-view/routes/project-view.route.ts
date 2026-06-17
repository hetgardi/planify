import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ProjectViewController } from "../controller/project-view.controller";

export class ProjectViewRoutes implements Routes {
  public path = "/dashboard/projects";
  public router = Router();
  private controller = new ProjectViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", this.controller.project);
  }
}
