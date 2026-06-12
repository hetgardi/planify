"use strict";
/**
 * routes/index.ts — API Router Composition
 *
 * This is where ALL route classes are instantiated and mounted.
 * Routes are NOT auto-discovered — every new module's route class
 * must be manually added to the `routes` array below.
 *
 * The composed router is mounted at /api/v1 in app.ts.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildApiRouter = buildApiRouter;
const express_1 = require("express");
// Import your route classes here:
// import { UserRoutes } from '../modules/user/routes/user.routes';
const auth_routes_1 = require("../modules/auth/routes/auth.routes");
const health_routes_1 = require("../modules/health/routes/health.routes");
const workspace_route_1 = require("../modules/workspace/routes/workspace.route");
const auth_view_route_1 = require("../modules/auth-view/routes/auth-view.route");
const workspace_view_route_1 = require("../modules/workspace-view/routes/workspace-view.route");
const dashboard_view_route_1 = require("../modules/dashboard-view/routes/dashboard-view.route");
const sections_routes_1 = require("../modules/sections/routes/sections.routes");
const tasks_route_1 = require("../modules/tasks/routes/tasks.route");
function buildApiRouter() {
    const router = (0, express_1.Router)();
    // Instantiate all route classes
    const routes = [
        /* Api Routes */
        // new UserRoutes(),
        new auth_routes_1.AuthRoutes(),
        new health_routes_1.HealthRoutes(),
        new workspace_route_1.WorkspaceRoutes(),
        /* View Routes */
        new auth_view_route_1.AuthViewRoutes(),
        new dashboard_view_route_1.DashboardViewRoutes(),
        new workspace_view_route_1.WorkspaceViewRoutes(),
        new dashboard_view_route_1.DashboardViewRoutes(),
        new sections_routes_1.SectionsRoutes(),
        new tasks_route_1.TaskRoutes()
    ];
    // Mount each route class on the router
    routes.forEach((route) => {
        router.use(route.path, route.router);
    });
    return router;
}
