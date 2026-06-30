import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { BurndownController } from "../controller/burndown.controller";
import {
  AuthMiddleware,
  ValidationMiddleware,
} from "../../../middlewares/auth.middleware";
import { BurndownValidator } from "../validation/burndown.validation";

export class BurndownRoutes implements Routes {
  public path: string = "/api/burndown";
  public router: Router = Router();

  private controller = new BurndownController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    /**
     * GET /api/burndown/projects/:projectId?metric=story_points|task_count|hours
     * Returns the full burndown/burnup chart data for a project.
     */
    this.router.get(
      "/projects/:projectId",
      AuthMiddleware.authenticateAccessToken(),
      ValidationMiddleware.validate(BurndownValidator.GetBoard, "params"),
      this.controller.getBoard
    );
  }
}
