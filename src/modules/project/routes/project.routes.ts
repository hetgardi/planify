import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ProjectController } from "../controller/project.controller";
//use when authentication required 
// import { AuthMiddleware } from "../../../middlewares/auth.middleware";


export class ProjectRoutes implements Routes {
    public path = "/workspace/:workspaceId/projects";
    public router = Router();
    private controller = new ProjectController();
    constructor() {
        this.initializeRoutes();
    }
    private initializeRoutes(): void {
        this.router.post("/", this.controller.createProject);
        this.router.get("/:projectId", this.controller.getProjectById);
    }
}