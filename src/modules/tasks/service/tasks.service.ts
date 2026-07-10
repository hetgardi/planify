import { ConflictException, NotFoundException, ForbiddenException } from "../../../common/helpers/response/http-exception";
import { CreateTaskData, Task, UpdateTaskData, Project, Section, TaskAssignee, TaskDependency } from "../interfaces/tasks.interface";
import TaskRepository, { TaskAssigneeRepository, TaskDependencyRepository } from "../repository/tasks.repository";

export default class TaskService {
    private taskRepository: TaskRepository;

    constructor() {
        this.taskRepository = new TaskRepository();
    }

    async getProjectBySectionId(sectionId: number): Promise<Section> {
        try {
            const project = await this.taskRepository.findProjectBySectionId(sectionId);

            if (!project) {
                throw new ConflictException(
                    `Project not found with section id: ${sectionId}`
                );
            }

            return project;
        } catch (error) {
            throw error;
        }
    }

    async getWorkspaceByProjectId(projectId: number): Promise<Project> {
        try {
            const workspace = await this.taskRepository.findWorkspaceByProjectId(projectId);

            if (!workspace) {
                throw new ConflictException(
                    `Workspace not found with project id: ${projectId}`
                );
            }

            return workspace;
        } catch (error) {
            throw error;
        }
    }

    async getTaskById(id: number, user_id: number): Promise<Task> {

        try {
            const task = await this.taskRepository.findById(id);
            if (!task) {
                throw new NotFoundException(
                    `Task not found`,
                );
            }
            const isInvited = await this.isUserInvitedToProject(user_id, task.project_id);
            // console.log('task validity',isInvited);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }

            return task;
        } catch (error) {
            throw error;
        }
    }

    async getTaskByTitle(title: string): Promise<Task> {

        try {
            const task = await this.taskRepository.findByTitle(title);

            if (!task) {
                throw new ConflictException(
                    `Task with Title: ${title} not found`,
                );
            }

            return task;
        } catch (error) {
            throw error;
        }
    }

    async getTaskBySectionId(id: number, user_id: number): Promise<Task[]> {

        try {

            const project = await this.taskRepository.findProjectBySectionId(id);
            if (!project) {
                throw new ConflictException(
                    `Project not found with section id: ${id}`
                );
            }

            const isInvited = await this.isUserInvitedToProject(user_id, project.project_id);
            // console.log('task validity',isInvited);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }

            const task = await this.taskRepository.findTaskBySectionId(id);

            if (!task || task.length === 0) {
                throw new ConflictException(
                    `Task not found`,
                );
            }

            return task;
        } catch (error) {
            throw error;
        }
    }

    async getTaskByProjectId(
        id: number,
        user_id: number,
        page: number = 1,
        limit: number = 10,
        search: string = "",
        sortBy: string = "created_at",
        sortOrder: "ASC" | "DESC" = "DESC",
        status_id: number | undefined,
        priority_id: number | undefined
    ): Promise<{
        tasks: Task[];
        pagination: {
          page: number;
          limit: number;
          total: number;
          totalPages: number;
          hasNextPage: boolean;
        };
    }> {
      try {
        const isInvited =
          await this.isUserInvitedToProject(
            user_id,
            id
          );
      
        if (!isInvited) {
          throw new ForbiddenException(
            "You do not have access to this project"
          );
        }
    
        const offset = (page - 1) * limit;
    
        const tasks =
          await this.taskRepository.findTaskByProjectId(
            id,
            page,
            limit,
            search,
            sortBy,
            sortOrder,
            offset,
            status_id,
            priority_id
          );
      
        const total =
          await this.taskRepository.countTaskByProjectId(
            id,
            search
          );
      
        return {
          tasks,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(
              total / limit
            ),
            hasNextPage:
              page * limit < total,
          },
        };
      } catch (error) {
        throw error;
      }
}

    async createTask(
        sectionId: number | null,
        projectId: number,
        workspaceId: number,
        userId: number,
        taskData: CreateTaskData
    ): Promise<Task> {

        const connection =
            await this.taskRepository.getConnection();

        try {

            await connection.beginTransaction();

            let subtaskLevel = 0;

            if (taskData.parent_task_id) {

                const parentTask =
                    await this.taskRepository.findById(
                        taskData.parent_task_id,
                        connection
                    );

                if (!parentTask) {
                    throw new ConflictException(
                        "Parent task not found"
                    );
                }

                if (parentTask.section_id !== sectionId) {
                    throw new ConflictException(
                        "Parent task must belong to the same project"
                    );
                }

                if (parentTask.subtask_level >= 3) {
                    throw new ConflictException(
                        "Maximum subtask depth reached"
                    );
                }

                subtaskLevel = parentTask.subtask_level + 1;
            }
            // check if person is invited to project
            const isInvited = await this.isUserInvitedToProject(userId, projectId);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }
            const task =
                await this.taskRepository.create(
                    {
                        section_id: sectionId || null,
                        project_id: projectId,
                        workspace_id: workspaceId,
                        user_id: userId,
                        subtask_level: subtaskLevel,
                        ...taskData
                    },
                    connection
                );

            await connection.commit();

            return task;

        } catch (error) {

            await connection.rollback();
            throw error;

        } finally {

            connection.release();
        }
    }

    async updateTask(
        taskId: number,
        data: UpdateTaskData,
        user_id: number
    ): Promise<Task> {

        // check if person is invited to project
        const task = await this.taskRepository.findById(taskId);
        if (!task) {
            throw new NotFoundException(
                `Task not found`,
            );
        }
        const isInvited = await this.isUserInvitedToProject(user_id, task.project_id);

        if (!isInvited) {
            throw new ForbiddenException(
                "You do not have access to this project"
            );
        }

        if (data.title) {
            const existing = await this.taskRepository.findByTitle(data.title);

            if (existing) {
                throw new ConflictException(
                    `Task Title: "${data.title}" is already taken. Please choose a different Title.`,
                );
            }
        }

        const connection = await this.taskRepository.getConnection();

        try {

            await connection.beginTransaction();

            const task = await this.taskRepository.update(taskId, data, connection);

            await connection.commit();

            if (!task) {
                throw new ConflictException(
                    `Task not found`,
                );
            }

            return task;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async deleteTask(
        taskId: number,
        user_id: number
    ): Promise<void> {

        const connection = await this.taskRepository.getConnection();

        try {
            // check if person is invited to project
            const task = await this.taskRepository.findById(taskId);
            if (!task) {
                throw new NotFoundException(
                    `Task not found`,
                );
            }
            const isInvited = await this.isUserInvitedToProject(user_id, task.project_id);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }

            await connection.beginTransaction();

            const deleted = await this.taskRepository.delete(taskId);

            await connection.commit();

            if (!deleted) {
                throw new ConflictException(
                    `Task not deleted`,
                );
            }
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async isUserInvitedToProject(
        userId: number,
        projectId: number
    ): Promise<boolean> {
        try {
            return await this.taskRepository.isUserInvitedToProject(userId, projectId);
        } catch (error) {
            throw new ForbiddenException(
                "You do not have access to this project"
            );
        }
    }
}

export class TaskAssigneeService {

    private taskAssigneeRepository: TaskAssigneeRepository;
    private taskRepository: TaskRepository;
    private taskService: TaskService;

    constructor() {
        this.taskAssigneeRepository = new TaskAssigneeRepository();
        this.taskRepository = new TaskRepository();
        // isUserInvitedToProject is part of TaskService but we can use it here as well, so we can create instance of TaskService and use it
        this.taskService = new TaskService();

    }

    async assignUser(
        taskId: number,
        userId: number ,
        assignedBy: number
    ): Promise<TaskAssignee> {

        const connection = await this.taskAssigneeRepository.getConnection();

        try {
            await connection.beginTransaction();

            // we need to check if person who want to asssign user to task is invited to project
            const task = await this.taskRepository.findById(taskId, connection);
            if (!task) {
                throw new NotFoundException(
                    `Task not found`,
                );
            }
            // console.log('assignedBy',assignedBy,'userId',userId,'task.project_id',task.project_id);

            const isInvited = await this.taskService.isUserInvitedToProject(assignedBy, task.project_id);
            const isUserInvited = await this.taskService.isUserInvitedToProject(userId, task.project_id);
            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }
            if (!isUserInvited) {
                throw new ForbiddenException(
                    "The user you are trying to assign does not have access to this project"
                );
            }

            const existing = await this.taskAssigneeRepository.findByTaskAndUser(
                taskId,
                userId
            );

            if (existing) {
                throw new ForbiddenException(
                    "User is already assigned to this task"
                );
            }

            const assignee = await this.taskAssigneeRepository.assignUser(
                taskId,
                userId,
                assignedBy
            );

            if (!assignee) {
                throw new ForbiddenException(
                    "Failed to assign user"
                );
            }
            console.log("before commited");

            await connection.commit();
            console.log("commited");

            return assignee;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    async getAssigneesByTaskId(
        taskId: number, user_id: number
    ): Promise<TaskAssignee[]> {
        try {
            // check if person is invited to project
            const task = await this.taskRepository.findById(taskId);
            if (!task) {
                throw new NotFoundException(
                    `Task not found`,
                );
            }
            const isInvited = await this.taskService.isUserInvitedToProject(user_id, task.project_id);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }
            return await this.taskAssigneeRepository.getAssigneesByTaskId(taskId);
        } catch (error) {
            throw error;
        }
    }

    async removeAssignee(
        taskId: number,
        userId: number,
        user_id: number
    ): Promise<void> {
        const connection = await this.taskAssigneeRepository.getConnection();

        try {
            await connection.beginTransaction();
            // check if person is invited to project
            const task = await this.taskRepository.findById(taskId, connection);
            if (!task) {
                throw new NotFoundException(
                    `Task not found`,
                );
            }
            const isInvited = await this.taskService.isUserInvitedToProject(user_id, task.project_id);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }
            const removed = await this.taskAssigneeRepository.removeAssignee(taskId, userId);

            if (!removed) {
                throw new ForbiddenException(
                    "Assignee not found"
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

export class TaskDependencyService {

    private taskDependencyRepository =
        new TaskDependencyRepository();

    private taskRepository = new TaskRepository();
    private taskService = new TaskService();

    async createDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        dependencyTypeId: number,
        user_id: number
    ): Promise<TaskDependency> {

        const connection =
            await this.taskDependencyRepository.getConnection();

        try {

            await connection.beginTransaction();
            if (blockingTaskId === dependentTaskId) {
                throw new ForbiddenException(
                    "Task cannot depend on itself"
                );
            }

            // check to both taskid exist and belong to same project and user has access to project
            const blockingTask =
                await this.taskRepository.findById(
                    blockingTaskId,
                );

            if (!blockingTask) {
                throw new NotFoundException(
                    "Blocking task not found"
                );
            }

            const dependentTask =
                await this.taskRepository.findById(
                    dependentTaskId,
                );

            if (!dependentTask) {
                throw new NotFoundException(
                    "Dependent task not found"
                );
            }
            if (blockingTask.project_id !== dependentTask.project_id) {
                throw new ForbiddenException(
                    "Tasks must belong to the same project"
                );
            }
            // check if user has access to project of blocking task (both tasks belong to same project so we can check one of them)
            const isInvited = await this.taskService.isUserInvitedToProject(user_id, blockingTask.project_id);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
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
                throw new ForbiddenException(
                    "Dependency already exists"
                );
            }

            const dependency =
                await this.taskDependencyRepository.createDependency(
                    blockingTaskId,
                    dependentTaskId,
                    dependencyTypeId,
                );

            if (!dependency) {
                throw new ForbiddenException(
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
        taskId: number,
        user_id: number
    ): Promise<TaskDependency[]> {
        // check if user has access to project of task
        const task = await this.taskRepository.findById(taskId);
        if (!task) {
            throw new NotFoundException(
                `Task not found`,
            );
        }
        const isInvited = await this.taskService.isUserInvitedToProject(user_id, task.project_id);

        if (!isInvited) {
            throw new ForbiddenException(
                "You do not have access to this project"
            );
        }
        return await this.taskDependencyRepository.getDependenciesByTaskId(taskId);
    }

    async removeDependency(
        blockingTaskId: number,
        dependentTaskId: number,
        user_id: number
    ): Promise<void> {

        const connection =
            await this.taskDependencyRepository.getConnection();

        try {
            
            // check to both taskid exist and belong to same project and user has access to project
            const blockingTask =
                await this.taskRepository.findById(
                    blockingTaskId,
                );

            if (!blockingTask) {
                throw new NotFoundException(
                    "Blocking task not found"
                );
            }

            const dependentTask =
                await this.taskRepository.findById(
                    dependentTaskId,
                );

            if (!dependentTask) {
                throw new NotFoundException(
                    "Dependent task not found"
                );
            }
            if (blockingTask.project_id !== dependentTask.project_id) {
                throw new ForbiddenException(
                    "Tasks must belong to the same project"
                );
            }
            // check if user has access to project of blocking task (both tasks belong to same project so we can check one of them)
            const isInvited = await this.taskService.isUserInvitedToProject(user_id, blockingTask.project_id);

            if (!isInvited) {
                throw new ForbiddenException(
                    "You do not have access to this project"
                );
            }

            await connection.beginTransaction();

            const removed =
                await this.taskDependencyRepository
                    .removeDependency(
                        blockingTaskId,
                        dependentTaskId
                    );

            if (!removed) {
                throw new ForbiddenException(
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