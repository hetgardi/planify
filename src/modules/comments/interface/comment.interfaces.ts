interface Comments {
    id: number;
    task_id: number;
    user_id: number;
    body_markdown: string;
    created_at: Date;
    updated_at: Date;
}

interface CreateComment {
    task_id: number;
    user_id: number;
    body_markdown: string;
}

interface UpdateComment {
    body_markdown: string;
}

interface CommentMentions {
    id: number;
    comment_id: number;
    task_id: number;
    mentioned_user_id: number;
}

interface CreateCommentMentions {
    comment_id: number;
    task_id: number;
    mentioned_user_id: number;
}