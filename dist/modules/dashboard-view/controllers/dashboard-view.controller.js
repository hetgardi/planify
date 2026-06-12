"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardViewController = void 0;
class DashboardViewController {
    constructor() {
        this.dashboard = (req, res) => {
            res.render("./partials/index", {
                heading: "Dashboard",
                content: "../dashboard/dashboard",
            });
        };
        this.kanban = (req, res) => {
            res.render("./partials/index", {
                heading: "Kanban",
                content: "../dashboard/kanban",
            });
        };
        this.calender = (req, res) => {
            res.render("./partials/index", {
                heading: "Calender",
                content: "../dashboard/calender",
            });
        };
        this.ganttChart = (req, res) => {
            res.render("./partials/index", {
                heading: "Gantt CHart",
                content: "../dashboard/gantt-chart",
            });
        };
    }
}
exports.DashboardViewController = DashboardViewController;
