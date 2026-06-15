import { generalResponse } from "../../../common/helpers/response/general-response";
// import { User } from "../../workspace/dto/workspace.dto";
import { CreateTaskData, UpdateTaskData } from "../interfaces/tasks.interface";
import TaskService, {TaskAssigneeService, TaskDependencyService}  from "../service/tasks.service";
import { NextFunction, Request, response, Response } from "express";
import { BadRequestException } from "../../../common/helpers/response/http-exception";

export class TaskController {
    private taskService: TaskService;

    constructor(){
        this.taskService = new TaskService;
    }

    public createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> =>{
        const body = req.body as CreateTaskData;

        const user = req.user;

        if(!user || !user.id){
            throw new BadRequestException("User not found");
        }

        try{
            const projectData = await this.taskService.getProjectBySectionId(Number(req.params.id));
            const projectId = projectData.project_id;

            const workspaceData = await this.taskService.getWorkspaceByProjectId(projectId);
            const workspaceId = workspaceData.workspace_id;

            if(!projectId || !workspaceId || !Number(req.params.id)){
                throw new BadRequestException("Invalid section id");
            }

            const task = await this.taskService.createTask(
                Number(req.params.id), projectId, workspaceId, user.id, body
            )

            generalResponse({
                req, 
                res, 
                data: task, 
                message: "Task created successfully",
                statusCode: 201
            })
        }catch(error){
            next(error);
        }
        
    }

    public getTaskById = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const task = await this.taskService.getTaskById(
                Number(req.params.id)
            );

            generalResponse({
                req,
                res,
                data: task,
                message: "Task fetched successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }

    public getTaskBySectionId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const task = await this.taskService.getTaskBySectionId(
                Number(req.params.id)
            );

            generalResponse({
                req,
                res,
                data: task,
                message: "Task fetched successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }

    public updateTask = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        const body = req.body as UpdateTaskData;

        try {

            const task = await this.taskService.updateTask(
                Number(req.params.id),
                body
            );

            generalResponse({
                req,
                res,
                data: task,
                message: "Task updated successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }

    public deleteTask = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            await this.taskService.deleteTask(
                Number(req.params.id)
            );

            generalResponse({
                req,
                res,
                data: null,
                message: "Task deleted successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }
}

export class TaskAssigneeController {

    private taskAssigneeService: TaskAssigneeService;

    constructor() {
        this.taskAssigneeService = new TaskAssigneeService();
    }

    public assignUser = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        const user = req.user ;

        if(!user || !user.id || !Number(req.params.taskId)){
            throw new BadRequestException("User not found");
        }

        try {

            const assignee =
                await this.taskAssigneeService.assignUser(
                    Number(req.params.taskId),
                    Number(req.body.user_id),
                    user.id
                );

            generalResponse({
                req,
                res,
                data: assignee,
                message: "User assigned successfully",
                statusCode: 201
            });

        } catch (error) {
            next(error);
        }
    }

    public getAssigneesByTaskId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const assignees =
                await this.taskAssigneeService.getAssigneesByTaskId(
                    Number(req.params.taskId)
                );

            generalResponse({
                req,
                res,
                data: assignees,
                message: "Assignees fetched successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }

    public removeAssignee = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            await this.taskAssigneeService.removeAssignee(
                Number(req.params.taskId),
                Number(req.params.userId)
            );

            generalResponse({
                req,
                res,
                data: null,
                message: "Assignee removed successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }
}

export class TaskDependencyController {

    private taskDependencyService: TaskDependencyService;

    constructor() {
        this.taskDependencyService = new TaskDependencyService();
    }

    public createDependency = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const dependency =
                await this.taskDependencyService.createDependency(
                    Number(req.body.blocking_task_id),
                    Number(req.body.dependent_task_id),
                    Number(req.body.dependency_type_id)
                );

            generalResponse({
                req,
                res,
                data: dependency,
                message: "Dependency created successfully",
                statusCode: 201
            });

        } catch (error) {
            next(error);
        }
    }

    public getDependenciesByTaskId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const dependencies =
                await this.taskDependencyService.getDependenciesByTaskId(
                    Number(req.params.taskId)
                );

            generalResponse({
                req,
                res,
                data: dependencies,
                message: "Dependencies fetched successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }

    public removeDependency = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            await this.taskDependencyService.removeDependency(
                Number(req.params.blockingTaskId),
                Number(req.params.dependentTaskId),
                Number(req.params.dependencyTypeId)
            );

            generalResponse({
                req,
                res,
                data: null,
                message: "Dependency removed successfully",
                statusCode: 200
            });

        } catch (error) {
            next(error);
        }
    }
}