interface Comment {
    id: number;
    task_id: number;
    user_id: number;
    body_markdown: string;
    created_at: Date;
    updated_at: Date;
}

interface CreateComment {
    task_id: number;
    body_markdown: string;
    mentioned_user_id?: number;
}

interface UpdateComment {
    body_markdown: string;
    mention_user_id?: number;
}

interface CommentMention {
    id: number;
    comment_id: number;
    task_id: number;
    mentioned_user_id: number;
}

interface CreateCommentMention {
    comment_id: number;
    task_id: number;
    mentioned_user_id: number;
}