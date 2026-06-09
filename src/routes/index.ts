/**
 * routes/index.ts — API Router Composition
 *
 * This is where ALL route classes are instantiated and mounted.
 * Routes are NOT auto-discovered — every new module's route class
 * must be manually added to the `routes` array below.
 *
 * The composed router is mounted at /api/v1 in app.ts.
 */

import { Router } from "express";
import { Routes } from "../common/interfaces/routes.interface";
// Import your route classes here:
// import { UserRoutes } from '../modules/user/routes/user.routes';

import { AuthRoutes } from "../modules/auth/routes/auth.routes";
import { HealthRoutes } from "../modules/health/routes/health.routes";
import { WorkspaceRoutes } from "../modules/workspace/routes/workspace.route";
import { AuthViewRoutes } from "../modules/auth-view/routes/auth-view.route";
import { ProjectRoutes } from "../modules/project/routes/project.routes";
import { AttachmentRoutes } from "../modules/attachment/routes/attachment.routes";
import { WorkspaceViewRoutes } from "../modules/workspace-view/routes/workspace-view.route";

export function buildApiRouter(): Router {
  const router = Router();

  // Instantiate all route classes
  const routes: Routes[] = [
    // new UserRoutes(),
    new AuthRoutes(),
    new HealthRoutes(),
    new WorkspaceRoutes(),
    new AuthViewRoutes(),
    new ProjectRoutes(),
    new AttachmentRoutes(),
    new WorkspaceViewRoutes(),
  ];

  // Mount each route class on the router
  routes.forEach((route) => {
    router.use(route.path, route.router);
  });

  return router;
}
