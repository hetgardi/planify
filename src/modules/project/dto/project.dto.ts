

export interface Project {
    id: number;
    workspace_id: number;
    user_id: number;
    name: string;
    description?: string | null;
    template_type: string;
    visibility: "PUBLIC" | "PRIVATE";
    status: string;
    start_date?: Date | null;
    end_date?: Date | null;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date | null;
}

export interface CreateProjectData {
    workspace_id: number;
    user_id: number;
    name: string;
    description?: string;
    template_type?: string;
    visibility?: "PUBLIC" | "PRIVATE";
    start_date?: Date;
    end_date?: Date;
}

export interface ProjectMember {
  id: number;
  project_id: number;
  user_id: number;

  project_role:string;

  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
}