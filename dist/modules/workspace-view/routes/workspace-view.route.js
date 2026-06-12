"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkspaceViewRoutes = void 0;
const express_1 = require("express");
const workspace_view_controller_1 = require("../controller/workspace-view.controller");
class WorkspaceViewRoutes {
    constructor() {
        this.path = "/dashboard/workspaces";
        this.router = (0, express_1.Router)();
        this.controller = new workspace_view_controller_1.WorkspaceViewController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get("/", this.controller.workspace);
        this.router.get("/create", this.controller.createWorkspace);
    }
}
exports.WorkspaceViewRoutes = WorkspaceViewRoutes;
