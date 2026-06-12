"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardViewRoutes = void 0;
const express_1 = require("express");
const dashboard_view_controller_1 = require("../controllers/dashboard-view.controller");
class DashboardViewRoutes {
    constructor() {
        this.path = "/dashboard";
        this.router = (0, express_1.Router)();
        this.controller = new dashboard_view_controller_1.DashboardViewController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get("/", this.controller.dashboard);
        this.router.get("/kanban", this.controller.kanban);
        this.router.get("/calender", this.controller.calender);
        this.router.get("/gantt-chart", this.controller.ganttChart);
    }
}
exports.DashboardViewRoutes = DashboardViewRoutes;
