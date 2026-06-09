export interface Project {
    id: number;
    workspace_id: number;
    name: string;
    description: string | null;
    visibility: string;
    start_date: Date | null;
    end_date: Date | null;
    created_by: number;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

export interface Task {
    id: number;
    workspace_id: number;
    project_id: number;
    section_id: number | null;
    parent_task_id: number | null;
    title: string;
    description: string | null;
    task_type:"Finish-Finish" | "Finish-Start" | "Start-Finish" | "Start-Start";
    task_priority_id: number;
    estimated_hours: number;
    actual_hours: number;
    start_date: Date | null;
    due_date: Date | null;
    completed_at: Date | null;
    created_by: number | null;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}   

export interface CreateTaskData {
    title: string;
    description?: string;
    section_id?: number;
    parent_task_id?: number;
    task_type?:"Finish-Finish" | "Finish-Start" | "Start-Finish" | "Start-Start";
    task_priority_id: number;
    estimated_hours?: number;
    actual_hours?: number;
    start_date?: Date;
    due_date?: Date;
}

export interface UpdateTaskData {
    title?: string;
    description?: string | null;
    section_id?: number | null;
    parent_task_id?: number | null;
    task_type?:"Finish-Finish" | "Finish-Start" | "Start-Finish" | "Start-Start";
    task_priority_id?: number;
    estimated_hours?: number;
    actual_hours?: number;
    start_date?: Date | null;
    due_date?: Date | null;
    completed_at?: Date | null;
}

// export interface TaskAssignees {
//     task_id: string;
//     user_id: string;
//     assigned_by: number;
//     assigned_at: Date;
// }

// export interface TaskDependencies {
//     id: string;
//     blocking_task_id: string;
//     dependent_task_id: string;
//     dependency_type: "blocks" | "is_blocked_by" | "relates_to" | "duplicates";
//     created_at: Date;
// }

//Task assignees
export interface TaskAssignee {
    id: number;
    task_id: number;
    user_id: number;
    assigned_by: number;
    assigned_at: Date;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

//Task dependency
export interface TaskDependency {
    id: number;
    blocking_task_id: number;
    dependent_task_id: number;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

//Task priorities
export interface TaskPriority {
    id: number;
    name:"Low" | "Medium" | "High" | "Urgent";
}

export interface TaskAttachments {
    id: string;
    task_id: string;
    uploaded_by: string;
    file_name: string;
    file_url: string;
    file_size_bytes: number;
    mime_type: string;
    uploaded_at: Date;
}

export interface Comments {
    id: string;
    task_id: string;
    user_id: string;
    body_markdown: string;
    created_by: Date;
    updated_by: Date;
}

export interface CommentMentions {
    id: string;
    comment_id: string;
    mentioned_user_id: string;
}