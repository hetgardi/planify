"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProjectRoutes = void 0;
const express_1 = require("express");
const project_controller_1 = require("../controller/project.controller");
//use when authentication required 
// import { AuthMiddleware } from "../../../middlewares/auth.middleware";
class ProjectRoutes {
    constructor() {
        this.path = "/projects";
        this.router = (0, express_1.Router)();
        this.controller = new project_controller_1.ProjectController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.post("/", this.controller.createProject);
    }
}
exports.ProjectRoutes = ProjectRoutes;
