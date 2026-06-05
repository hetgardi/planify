/**
 * routes/index.ts — API Router Composition
 *
 * This is where ALL route classes are instantiated and mounted.
 * Routes are NOT auto-discovered — every new module's route class
 * must be manually added to the `routes` array below.
 *
 * The composed router is mounted at /api/v1 in app.ts.
 */

<<<<<<< HEAD
import { Router } from 'express';
import { Routes } from '../common/interfaces/routes.interface';
// Import your route classes here:
// import { UserRoutes } from '../modules/user/routes/user.routes';
import { AuthRoutes } from '../modules/auth/routes/auth.routes';
import { HealthRoutes } from '../modules/health/routes/health.routes';
=======
import { Router } from "express";
import { Routes } from "../common/interfaces/routes.interface";
import { WorkspaceRoutes } from "../modules/workspace/routes/workspace.route";
import { AuthViewRoutes } from "../modules/auth-view/routes/auth-view.route";
>>>>>>> 7ffacdc24bdf555b238e91145f2e89267e566cc9

export function buildApiRouter(): Router {
  const router = Router();

  // Instantiate all route classes
<<<<<<< HEAD
  const routes: Routes[] = [
    // new UserRoutes(),
    new AuthRoutes(),
    new HealthRoutes(),
  ];
=======
  const routes: Routes[] = [new WorkspaceRoutes(), new AuthViewRoutes()];
>>>>>>> 7ffacdc24bdf555b238e91145f2e89267e566cc9

  // Mount each route class on the router
  routes.forEach((route) => {
    router.use(route.path, route.router);
  });

  return router;
}
