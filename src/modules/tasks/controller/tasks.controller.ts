import { generalResponse } from "../../../common/helpers/response/general-response";
// import { User } from "../../workspace/dto/workspace.dto";
import { CreateTaskData, UpdateTaskData } from "../interfaces/tasks.interface";
import TaskService, { TaskAssigneeService, TaskDependencyService } from "../service/tasks.service";
import { NextFunction, Request, response, Response } from "express";
import { BadRequestException, ForbiddenException } from "../../../common/helpers/response/http-exception";

export class TaskController {
    private taskService: TaskService;

    constructor() {
        this.taskService = new TaskService;
    }

    // public createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> =>{
    //     const body = req.body as CreateTaskData;

    //     // note* user will enter section id if they want to create task in a section, otherwise they will must enter project id if they want to create task in a project

    //     const user = req.user;

    //     if(!user || !user.id){
    //         throw new BadRequestException("User not found");
    //     }

    //     try{
    //         if(req.params.sectionId){

    //             const projectData = await this.taskService.getProjectBySectionId(Number(req.params.sectionId));
    //             const projectId = projectData.project_id;

    //             // check if person is invited to the project or not
    //             const isUserInvited = await this.taskService.isUserInvitedToProject(projectId, user.id);
    //             if(!isUserInvited){
    //                 throw new BadRequestException("User is not invited to the project");
    //             }

    //             const workspaceData = await this.taskService.getWorkspaceByProjectId(projectId);
    //             const workspaceId = workspaceData.workspace_id;

    //             if(!projectId || !workspaceId || !Number(req.params.sectionId)){
    //                 throw new BadRequestException("Invalid try");
    //             }

    //             const task = await this.taskService.createTask(
    //                 Number(req.params.sectionId), projectId, workspaceId, user.id, body
    //             )

    //             generalResponse({
    //                 req, 
    //                 res, 
    //                 data: task, 
    //                 message: "Task created successfully",
    //                 statusCode: 201
    //             })

    //         }else if(req.params.projectId){

    //             const workspaceData = await this.taskService.getWorkspaceByProjectId(Number(req.params.projectId));
    //             const workspaceId = workspaceData.workspace_id;

    //             if(!workspaceId || !Number(req.params.projectId)){
    //                 throw new BadRequestException("Invalid project id");
    //             }

    //             const task = await this.taskService.createTask(
    //                 null, Number(req.params.projectId), workspaceId, user.id, body
    //             )

    //             generalResponse({
    //                 req, 
    //                 res, 
    //                 data: task, 
    //                 message: "Task created successfully",
    //                 statusCode: 201
    //             })

    //         }else{
    //             throw new BadRequestException("Section id or project id is required");
    //         }
    //         // if(req.params.id){

    //         // }
    //         // const projectData = await this.taskService.getProjectBySectionId(Number(req.params.id));
    //         // const projectId = projectData.project_id;

    //         // const workspaceData = await this.taskService.getWorkspaceByProjectId(projectId);
    //         // const workspaceId = workspaceData.workspace_id;

    //         // if(!projectId || !workspaceId || !Number(req.params.id)){
    //         //     throw new BadRequestException("Invalid section id");
    //         // }

    //         // const task = await this.taskService.createTask(
    //         //     Number(req.params.id), projectId, workspaceId, user.id, body
    //         // )

    //         // generalResponse({
    //         //     req, 
    //         //     res, 
    //         //     data: task, 
    //         //     message: "Task created successfully",
    //         //     statusCode: 201
    //         // })
    //     }catch(error){
    //         next(error);
    //     }

    // }
    public createTask = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        const body = req.body as CreateTaskData;
        const user = req.user;

        if (!user?.id) {
            throw new BadRequestException("User not found");
        }

        const sectionId = req.params.sectionId
            ? Number(req.params.sectionId)
            : null;

        const projectId = req.params.projectId
            ? Number(req.params.projectId)
            : null;

        try {

            // Must provide either sectionId or projectId
            if (!sectionId && !projectId) {
                throw new BadRequestException(
                    "Either sectionId or projectId is required"
                );
            }

            // If section exists, use its project automatically
            if (sectionId) {

                const projectData =
                    await this.taskService.getProjectBySectionId(sectionId);

                const actualProjectId = projectData.project_id;

                const workspaceData =
                    await this.taskService.getWorkspaceByProjectId(actualProjectId);

                const task = await this.taskService.createTask(
                    sectionId,
                    actualProjectId,
                    workspaceData.workspace_id,
                    user.id,
                    body
                );

                generalResponse({
                    req,
                    res,
                    data: task,
                    message: "Task created successfully",
                    statusCode: 201
                });
            }
            else if (projectId) {
                const workspaceData =
                    await this.taskService.getWorkspaceByProjectId(projectId);

                const task = await this.taskService.createTask(
                    null,
                    projectId!,
                    workspaceData.workspace_id,
                    user.id,
                    body
                );

                generalResponse({
                    req,
                    res,
                    data: task,
                    message: "Task created successfully",
                    statusCode: 201
                });
            }
            else {
                throw new BadRequestException(
                    "Invalid request: sectionId or projectId is required"
                );
            }





        } catch (error) {
            next(error);
        }
    };


    public getTaskById = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const user = req.user;

        if (!user || !user.id) {
            throw new BadRequestException("User not found");
        }

        const user_id = user.id;
        try {

            const task = await this.taskService.getTaskById(
                Number(req.params.id),
                user_id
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
        const user = req.user;

        if (!user || !user.id) {
            throw new BadRequestException("User not found");
        }

        const user_id = user.id;
        try {


            const task = await this.taskService.getTaskBySectionId(
                Number(req.params.id),
                user_id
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

    public getTaskByProjectId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {
        const user = req.user;

        if (!user || !user.id) {
            throw new BadRequestException("User not found");
        }

        const user_id = user.id;
        try {

            const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
            const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;
            const search = req.query.search ? (req.query.search as string) : '';
            const sortBy = req.query.sortBy ? (req.query.sortBy as string) : 'created_at';
            const sortOrder = req.query.sortOrder ? (req.query.sortOrder as string) : 'desc';
            const statusId = req.query.statusId ? parseInt(req.query.statusId as string, 10) : undefined;
            const priorityId = req.query.priorityId ? parseInt(req.query.priorityId as string, 10) : undefined;

            const task = await this.taskService.getTaskByProjectId(
                Number(req.params.id),
                user_id,
                page,
                limit,
                search,
                sortBy,
                sortOrder,
                statusId,
                priorityId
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
        const user = req.user;

        if (!user || !user.id) {
            throw new BadRequestException("User not found");
        }

        const user_id = user.id;

        try {

            const task = await this.taskService.updateTask(
                Number(req.params.id),
                body,
                user_id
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
        const user = req.user;

        if (!user || !user.id) {
            throw new BadRequestException("User not found");
        }
        const user_id = user.id;
        try {

            await this.taskService.deleteTask(
                Number(req.params.id),
                user_id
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

        const user = req.user;

        if (!user || !user.id || !Number(req.params.taskId)) {
            throw new BadRequestException("User not found");
        }
        const assigneeIds = req.body.assignee_ids as number[];
        try {

            const assignee =
                await this.taskAssigneeService.assignUser(
                    Number(req.params.taskId),
                    Number(req.body.user_id),
                    user.id
                );
            console.log(assignee);
            console.log("assigne successfully");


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
            const user = req.user;

            if (!user || !user.id || !Number(req.params.taskId)) {
                throw new BadRequestException("User not found");
            }
            const user_id = user.id;
            const assignees =
                await this.taskAssigneeService.getAssigneesByTaskId(
                    Number(req.params.taskId),
                    user_id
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
        const user = req.user;
        if (!user || !user.id || !Number(req.params.taskId) || !Number(req.params.userId)) {
            throw new BadRequestException("User not found");
        }
        const user_id = user.id;
        try {

            await this.taskAssigneeService.removeAssignee(
                Number(req.params.taskId),
                Number(req.params.userId),
                user_id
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
            const user = req.user;  
            if (!user || !user.id) {
                throw new BadRequestException("User not found");
            }
            const user_id = user.id;
            const dependency =
                await this.taskDependencyService.createDependency(
                    Number(req.body.blocking_task_id),
                    Number(req.body.dependent_task_id),
                    Number(req.body.dependency_type_id),
                    user_id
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
            const user = req.user;
            if (!user || !user.id || !Number(req.params.taskId)) {
                throw new BadRequestException("User not found");
            }   
            const user_id = user.id;
            const dependencies =
                await this.taskDependencyService.getDependenciesByTaskId(
                    Number(req.params.taskId),
                    user_id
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
            const user = req.user;
            if (!user || !user.id || !Number(req.params.blockingTaskId) || !Number(req.params.dependentTaskId)) {
                throw new BadRequestException("User not found");
            }   
            const user_id = user.id;
            await this.taskDependencyService.removeDependency(
                Number(req.params.blockingTaskId),
                Number(req.params.dependentTaskId),
                user_id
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