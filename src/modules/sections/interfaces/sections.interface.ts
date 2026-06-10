export interface Section{
    id: number;
    project_id: number;
    name: string;
    display_order: number;
    color: string;
    created_at: string;
    updated_at: string;
    deleted_at: string;
}

export interface CreateSection{
    project_id: number;
    name: string;
    display_order?: number;
    color?: string;
}

export interface UpdateSection{
    name?: string;
    display_order?: number;
    color?: string | null;
}