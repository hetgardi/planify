import {Router} from "express";
import {Routes} from "../../../common/interfaces/routes.interface";

//make this file in contoller file first 
import  {ProjectController } from '../controller/project.controller';
export class ProjectRoutes implements Routes{
    public path: string ='/project';
    public route:Router = Router();


    private projectController = new ProjectController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    

    this.router.post("/", this.projectController.createProject);
    this.router.get("/", this.projectController.getAllProjects);
    this.router.get("/:id", this.projectController.getProjectById);
    this.router.put("/:id", this.projectController.updateProject);
    this.router.delete("/:id", this.projectController.deleteProject);
  }
}