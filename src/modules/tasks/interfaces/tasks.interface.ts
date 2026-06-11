export interface Project {
    id: number;
    workspace_id: number;
    user_id: number;
    name: string;
    description: string | null;
    template_type_id: number;
    visibility_type_id: number;
    status_id: number;
    start_date: Date | null;
    end_date: Date | null;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

export interface Section {
    id: number;
    project_id: number;
    name: string;
    display_order: number;
    color: string | null;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}

export interface Task {
    id: number;
    workspace_id: number;
    project_id: number;
    user_id: number;
    section_id: number | null;
    sprint_id: number | null;
    parent_task_id: number | null;
    title: string;
    description_md: string | null;
    task_type_id: number;
    priority_id: number;
    status_id: number;
    story_points: number| null;
    subtask_level: number;
    start_date: Date | null;
    due_date: Date | null;
    completed_at: Date | null;
    estimated_hours: number | null;
    logged_hours: number;
    progress_pct: number;
    is_archived: number;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}   

export interface CreateTaskData {
    title: string;
    description_md?: string;
    sprint_id?: number;
    parent_task_id?: number;
    task_type_id?: number;
    priority_id?: number;
    status_id?: number;
    story_points?: number;
    start_date?: Date;
    due_date?: Date;
    estimated_hours?: number;
}

export interface UpdateTaskData {
    title?: string;
    description_md?: string | null;
    sprint_id?: number | null;
    parent_task_id?: number | null;
    task_type_id?: number;
    priority_id?: number;
    status_id?: number;
    story_points?: number | null;
    start_date?: Date | null;
    due_date?: Date | null;
    estimated_hours?: number | null;
    completed_at?: Date | null;
    logged_hours?: number;
    progress_pct?: number;
    is_archived?: boolean;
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
    name:"LOW" | "MEDIUM" | "HIGH" | "URGENT";
    display_order: 1 | 2 | 3 | 4;
}

// export interface TaskAttachments {
//     id: string;
//     task_id: string;
//     uploaded_by: string;
//     file_name: string;
//     file_url: string;
//     file_size_bytes: number;
//     mime_type: string;
//     uploaded_at: Date;
// }

// export interface Comments {
//     id: string;
//     task_id: string;
//     user_id: string;
//     body_markdown: string;
//     created_by: Date;
//     updated_by: Date;
// }

// export interface CommentMentions {
//     id: string;
//     comment_id: string;
//     mentioned_user_id: string;
// }