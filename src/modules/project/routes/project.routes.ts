import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { ProjectController } from "../controller/project.controller";
import { AuthMiddleware } from "../../../middlewares/auth.middleware";


export class ProjectRoutes implements Routes {
    public path = "/workspace/:workspaceId/projects";
    public router = Router({ mergeParams: true });
    private controller = new ProjectController();
    constructor() {
        this.initializeRoutes();
    }
    private initializeRoutes(): void {
        this.router.post("/", AuthMiddleware.authenticateAccessToken(), this.controller.createProject);
        this.router.get("/myProjects", AuthMiddleware.authenticateAccessToken(), this.controller.getMyProjects);
        this.router.get("/:projectId", AuthMiddleware.authenticateAccessToken(), this.controller.getProjectById);
        this.router.put("/:projectId" , AuthMiddleware.authenticateAccessToken(), this.controller.updateProject);
        this.router.delete("/:projectId" , AuthMiddleware.authenticateAccessToken(), this.controller.deleteProject);
    }
}