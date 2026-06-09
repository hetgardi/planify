import { generalResponse } from "../../../common/helpers/response/general-response";
import { User } from "../../workspace/dto/workspace.dto";
import { CreateTaskData, UpdateTaskData } from "../interfaces/tasks.interface";
import TaskService from "../service/tasks.service";
import { NextFunction, Request, Response } from "express";

export class TaskController {
    private taskService: TaskService;

    constructor(){
        this.taskService = new TaskService;
    }

    public createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> =>{
        try{

        }catch(error){
            const body = req.body as CreateTaskData;

            const user = req.user as User;

            try{
                const task = await this.taskService.createTask(
                    Number(req.params.id), user.id, body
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

    public getTaskByProjectId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> => {

        try {

            const task = await this.taskService.getTaskByProjectId(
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