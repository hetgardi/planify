import { RowDataPacket } from 'mysql2';
export interface Section {
    id: number;
    project_id: number;
    workspace_id: number;
    name: string;
    display_order: number;
    color: string;
    created_at: string;
    updated_at: string;
    deleted_at: string;
}

export interface CreateSection {
    project_id: number;
    workspace_id: number;
    name: string;
    display_order?: number;
    color?: string;
}

export interface UpdateSection {
    name?: string;
    display_order?: number;
    color?: string ;
}

export type SectionRow = RowDataPacket & {
    id: number;
    project_id: number;
    workspace_id: number;
    name: string;
    display_order: number;
    color: string;
    created_at: string;
    updated_at: string;
    deleted_at: string;
};