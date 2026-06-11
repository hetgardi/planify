import { ConflictException, NotFoundException } from "../../../common/helpers/response/http-exception";
import { CreateTaskData, Task, UpdateTaskData, Project, Section, TaskAssignee, TaskDependency } from "../interfaces/tasks.interface";
import TaskRepository, { TaskAssigneeRepository, TaskDependencyRepository } from "../repository/tasks.repository";

export default class TaskService{
    private taskRepository: TaskRepository;

    constructor() {
        this.taskRepository = new TaskRepository();
    }

    async getProjectBySectionId(sectionId: number): Promise<Section> {
        try{
            const project = await this.taskRepository.findProjectBySectionId(sectionId);

            if(!project){
                throw new ConflictException(
                    `Project not found with section id: ${sectionId}`
                );
            }

            return project;
        }catch(error){
            throw error;
        }
    }

    async getWorkspaceByProjectId(projectId: number): Promise<Project> {
        try{
            const workspace = await this.taskRepository.findWorkspaceByProjectId(projectId);

            if(!workspace){
                throw new ConflictException(
                    `Workspace not found with project id: ${projectId}`
                );
            }

            return workspace;
        }catch(error){
            throw error;
        }
    }

    async getTaskById(id: number): Promise<Task> {

        try{
            const task = await this.taskRepository.findById(id);

            if (!task) {
                throw new ConflictException(
                        `Task not found`,
                );
            }

            return task;
        }catch(error){
            throw error;
        }
    }

    async getTaskByTitle(title: string): Promise<Task> {

        try{
            const task = await this.taskRepository.findByTitle(title);

            if(!task) {
                throw new ConflictException(
                        `Task with Title: ${title} not found`,
                );
            }

            return task;
        }catch(error){
            throw error;
        }
    }

    async getTaskBySectionId(id: number): Promise<Task[]> {

        try{
            const task = await this.taskRepository.findTaskBySectionId(id);

            if (!task) {
                throw new ConflictException(
                        `Task not found`,
                );
            }

            return task;
        }catch(error){
            throw error;
        }
    }

    async createTask(
        sectionId: number,
        projectId: number,
        workspaceId: number,
        userId: number,
        taskData: CreateTaskData
    ): Promise<Task> {
        const existing = await this.taskRepository.findByTitle(taskData.title);

        const connection = await this.taskRepository.getConnection();
        try{
            await connection.beginTransaction();

            if(existing){
                throw new ConflictException(
                        `Task Title: "${taskData.title}" is already taken. Please choose a different Title.`,
                );
            }

            const task = await this.taskRepository.create({
                section_id: sectionId,
                project_id: projectId,
                workspace_id: workspaceId,
                user_id: userId,
                ...taskData
            }, connection);

            await connection.commit();

            return task;
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    async updateTask(
        taskId: number,
        data: UpdateTaskData
    ): Promise<Task> {
        if(data.title){
            const existing = await this.taskRepository.findByTitle(data.title);

            if(existing){
                throw new ConflictException(
                        `Task Title: "${data.title}" is already taken. Please choose a different Title.`,
                );
            }
        }

        const connection = await this.taskRepository.getConnection();

        try{
            
            await connection.beginTransaction();

            const task =await this.taskRepository.update(taskId, data, connection);

            await connection.commit();

            if (!task) {
                throw new ConflictException(
                            `Task not found`,
                    );
            }

            return task;
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    async deleteTask(
        taskId: number
    ): Promise<void> {

        const connection = await this.taskRepository.getConnection();

        try{
            await connection.beginTransaction();

            const deleted = await this.taskRepository.delete(taskId);

            await connection.commit();

            if (!deleted) {
                throw new ConflictException(
                            `Task not deleted`,
                    );
            }
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    // async isDeveloper(
    //     taskId: number,
    //     userId: number,
    // ): Promise<boolean>{
    //     try{
    //         const task = await this.taskRepository.findById(taskId);

    //         if(!task){
    //             throw new NotFoundException(
    //                 `Task not found`
    //             );
    //         }

    //         const taskMember = await this.taskRepository.findTaskMember(taskId, userId);

    //         if(!taskMember){
    //             throw new NotFoundException(
    //               `Task member not found`,
    //             );
    //         }

    //         return taskMem 
    //     }catch(error){

    //     }
    // }
}

export class TaskAssigneeService {

    private taskAssigneeRepository: TaskAssigneeRepository;

    constructor() {
        this.taskAssigneeRepository = new TaskAssigneeRepository();
    }

    async assignUser(
        taskId: number,
        userId: number,
        assignedBy: number
    ): Promise<TaskAssignee> {

        const connection = await this.taskAssigneeRepository.getConnection();

        try{
            await connection.beginTransaction();

            const existing = await this.taskAssigneeRepository.findByTaskAndUser(
                        taskId,
                        userId
                    );
                
            if(existing) {
                throw new Error(
                    "User is already assigned to this task"
                );
            }

            const assignee = await this.taskAssigneeRepository.assignUser(
                    taskId,
                    userId,
                    assignedBy
                );

            if (!assignee) {
                throw new Error(
                    "Failed to assign user"
                );
            }

            await connection.commit();

            return assignee;
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }

    async getAssigneesByTaskId(
        taskId: number
    ): Promise<TaskAssignee[]> {
        try{
            return await this.taskAssigneeRepository.getAssigneesByTaskId(taskId);
        }catch(error){
            throw error;
        }
    }

    async removeAssignee(
        taskId: number,
        userId: number
    ): Promise<void> {
        const connection = await this.taskAssigneeRepository.getConnection();

        try{
            await connection.beginTransaction();
            const removed = await this.taskAssigneeRepository.removeAssignee(taskId, userId);

            if (!removed) {
                throw new Error(
                    "Assignee not found"
                );
            }

            await connection.commit();
        }catch(error){
            await connection.rollback();
            throw error;
        }finally{
            connection.release();
        }
    }
}

export class TaskDependencyService {

    private taskDependencyRepository =
        new TaskDependencyRepository();

    async createDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        dependencyTypeId: number
    ): Promise<TaskDependency> {

        const connection =
            await this.taskDependencyRepository.getConnection();

        try {

            await connection.beginTransaction();

            if (blockingTaskId === dependentTaskId) {
                throw new Error(
                    "Task cannot depend on itself"
                );
            }

            const existing =
                await this.taskDependencyRepository.findDependency(
                    blockingTaskId,
                    dependentTaskId,
                    dependencyTypeId,
                    connection
                );

            if (existing) {
                throw new Error(
                    "Dependency already exists"
                );
            }

            const dependency =
                await this.taskDependencyRepository.createDependency(
                    blockingTaskId,
                    dependentTaskId,
                    dependencyTypeId,
                    connection
                );

            if (!dependency) {
                throw new Error(
                    "Failed to create dependency"
                );
            }

            await connection.commit();

            return dependency;

        } catch (error) {

            await connection.rollback();
            throw error;

        } finally {

            connection.release();
        }
    }

    async getDependenciesByTaskId(
        taskId: number
    ): Promise<TaskDependency[]> {

        return await this.taskDependencyRepository.getDependenciesByTaskId(taskId);
    }

    async removeDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        dependencyTypeId: number
    ): Promise<void> {

        const connection =
            await this.taskDependencyRepository.getConnection();

        try {

            await connection.beginTransaction();

            const removed =
                await this.taskDependencyRepository
                    .removeDependency(
                        blockingTaskId,
                        dependentTaskId,
                        dependencyTypeId,
                        connection
                    );

            if (!removed) {
                throw new Error(
                    "Dependency not found"
                );
            }

            await connection.commit();

        } catch (error) {

            await connection.rollback();
            throw error;

        } finally {

            connection.release();
        }
    }
}