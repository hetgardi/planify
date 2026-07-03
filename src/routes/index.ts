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
import { AuthRoutes } from "../modules/auth/routes/auth.routes";
import { HealthRoutes } from "../modules/health/routes/health.routes";
import { WorkspaceRoutes } from "../modules/workspace/routes/workspace.route";
import { AuthViewRoutes } from "../modules/auth-view/routes/auth-view.route";
import { WorkspaceViewRoutes } from "../modules/workspace-view/routes/workspace-view.route";
import { ProjectRoutes } from "../modules/project/routes/project.routes";
import { DashboardViewRoutes } from "../modules/dashboard-view/routes/dashboard-view.route";
import { SectionsRoutes } from "../modules/sections/routes/sections.routes";
import { TaskRoutes } from "../modules/tasks/routes/tasks.route";
import { ProjectViewRoutes } from "../modules/project-view/routes/project-view.route";
import { CommentRoutes } from "../modules/comments/routes/comment.route";
import { AttachmentRoutes } from "../modules/attachment/routes/attachment.routes";
import { KanbanRoutes } from "../modules/kanban/routes/kanban.routes";
import { KanbanViewRoutes } from "../modules/kanban-view/routes/kanban-view.routes";
// ─── Gantt chart module ───────────────────────────────────────────────────────
import { GanttRoutes } from "../modules/gantt/routes/gantt.routes";
import { GanttViewRoutes } from "../modules/gantt-view/routes/gantt-view.routes";
// ─── Burndown / Burnup chart module ───────────────────────────────────────────
import { BurndownRoutes } from "../modules/burndown/routes/burndown.routes";
import { BurndownViewRoutes } from "../modules/burndown-view/routes/burndown-view.routes";

import { CalendarRoutes } from "../modules/calendar/routes/calendar.routes";
import { CalendarViewRoutes } from "../modules/calendar-view/routes/calendar-view.routes";

import { ListRoutes } from "../modules/list/routes/list.routes";
import { ListViewRoutes } from "../modules/list-view/routes/list-view.routes";

export function buildApiRouter(): Router {
  const router = Router();

  // Instantiate all route classes
  const routes: Routes[] = [
    /* Api Routes */
    new AuthRoutes(),
    new HealthRoutes(),
    new WorkspaceRoutes(),
    new ProjectRoutes(),
    new SectionsRoutes(),
    new TaskRoutes(),
    new CommentRoutes(),
    new AttachmentRoutes(),
    new KanbanRoutes(),
    new GanttRoutes(),         
    new BurndownRoutes(),      
    new CalendarRoutes(),
    new ListRoutes(),

    /* View Routes */
    new AuthViewRoutes(),
    new DashboardViewRoutes(),
    new WorkspaceViewRoutes(),
    new ProjectViewRoutes(),
    new KanbanViewRoutes(),
    new GanttViewRoutes(),     
    new ListViewRoutes(),
    new BurndownViewRoutes(),  
    new CalendarViewRoutes(),
  ];

  // Mount each route class on the router
  routes.forEach((route) => {
    console.log("Mounting route:", route.path);
    router.use(route.path, route.router);
  });

  return router;
}