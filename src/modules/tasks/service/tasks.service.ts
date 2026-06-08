import { CreateTaskData, Task, UpdateTaskData } from "../interfaces/tasks.interface";
import TaskRepository from "../repository/tasks.repository";

export default class TaskService{
    private taskRepository: TaskRepository;

    constructor() {
        this.taskRepository = new TaskRepository();
    }

    async getTaskById(id: number): Promise<Task> {

        const task = await this.taskRepository.findById(id);

        if (!task) {
            throw new Error("Task not found");
        }

        return task;
    }

    async createTask(
        projectId: number,
        userId: number,
        taskData: CreateTaskData
    ): Promise<Task> {

        const task = await this.taskRepository.create({
            project_id: projectId,
            user_id: userId,
            ...taskData
        });

        return task;
    }

    async updateTask(
        taskId: number,
        data: UpdateTaskData
    ): Promise<Task> {

        const task =await this.taskRepository.update(taskId, data);

        if (!task) {
            throw new Error("Task not found");
        }

        return task;
    }

    async deleteTask(
        taskId: number
    ): Promise<void> {

        const deleted =
            await this.taskRepository.delete(taskId);

        if (!deleted) {
            throw new Error("Task not found");
        }
    }
}