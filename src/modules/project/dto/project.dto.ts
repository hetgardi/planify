export interface Project {
  id: number;

  workspace_id: number;

  name: string;
  description?: string | null;

  template_type_id: number;
  visibility_type_id: number;
  status_id: number;

  start_date?: Date | null;
  end_date?: Date | null;

  created_by: number;

  created_at: Date;
  updated_at: Date;
  deleted_at?: Date | null;
}

export interface CreateProjectData {
  workspace_id: number;
  user_id: number;

  name: string;
  description?: string;

  template_type_id?: number;
  visibility_type_id?: number;
  status_id?: number;

  start_date?: Date;
  end_date?: Date;
}

export interface ProjectMember {
  id: number;

  project_id: number;
  user_id: number;

  role_id: number;

  created_at: Date;
  updated_at: Date;
}


export interface UpdateProjectData {
    name?: string;
    description?: string;
    template_type_id?: number;
    visibility_type_id?: number;
    status_id?: number;
    start_date?: Date;
    end_date?: Date;
}