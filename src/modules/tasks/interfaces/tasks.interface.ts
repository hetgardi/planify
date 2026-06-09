export interface Task {
    id: number;
    user_id: number;
    project_id: number;
    section_id: string | null;
    sprint_id: string | null;
    parent_task_id: string | null;
    title: string;
    description_md: string| null;
    task_type: "story" | "bug" | "epic" | "task" | "subtask";
    priority: "low" | "medium" | "high" | "urgent";
    status: "todo" | "in_progress" | "in_review" | "done" | "cancelled";
    story_points: number | null;
    subtask_level: number | null;
    start_date: Date | null;
    due_date: Date | null;
    estimated_hours: number | null;
    logged_hours: number | null;
    progress_pct: number;
    is_archived: number;
    created_at: Date;
    updated_at: Date;
    deleted_at: Date | null;
}   

export interface CreateTaskData {
    title: string;
    description_md?: string| null;
    task_type?: "story" | "bug" | "epic" | "task" | "subtask";
    priority?: "low" | "medium" | "high" | "urgent";
    status?: "todo" | "in_progress" | "in_review" | "done" | "cancelled";
    section_id?: string | null;
    sprint_id?: string | null;
    parent_task_id?: string | null;
    story_points?: number | null;
    start_date?: Date | null;
    due_date?: Date | null;
    estimated_hours?: number | null;
}

export interface UpdateTaskData {
    title?: string;
    description_md?: string | null;
    task_type?: "story" | "bug" | "epic" | "task" | "subtask";
    priority?: "low" | "medium" | "high" | "urgent";
    status?: "todo" | "in_progress" | "in_review" | "done" | "cancelled";
    section_id?: string | null;
    sprint_id?: string | null;
    parent_task_id?: string | null;
    story_points?: number | null;
    start_date?: Date | null;
    due_date?: Date | null;
    estimated_hours?: number | null;
}

export interface TaskAssignees {
    task_id: string;
    user_id: string;
    assigned_at: Date;
}

export interface TaskDependencies {
    id: string;
    blocking_task_id: string;
    dependent_task_id: string;
    dependency_type: "blocks" | "is_blocked_by" | "relates_to" | "duplicates";
    created_at: Date;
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