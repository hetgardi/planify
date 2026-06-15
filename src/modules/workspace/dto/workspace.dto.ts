// DTO = Data Transfer Object
// These are just TypeScript interfaces that define the shape of data

// -------------------------------------------------------------------
// What we expect in req.body when creating a workspace
// -------------------------------------------------------------------
export interface CreateWorkspaceBody {
  role_id?: number;
  user_id: number;
  name: string;
  description: string;
  plan_id?: number;
}

// -------------------------------------------------------------------
// What the service receives (body + user_id from auth middleware)
// -------------------------------------------------------------------
export interface CreateWorkspaceData {
  user_id: number;
  name: string;
  slug: string;
  plan_id: number;
  description: string;
}

// -------------------------------------------------------------------
// What the service receives (body + user_id from auth middleware)
// -------------------------------------------------------------------
export interface UpdateWorkspaceData {
  name?: string;
  slug?: string;
  plan_id?: number;
  description?: string;
  deleted_at?: Date;
}

//-----------------------------------
// permission interface
//-----------------------------------
export interface PermissionData {
  id: number;
  name: string;
  scope_id: number;
}

// -------------------------------------------------------------------
// Shape of a workspace row coming back from DB
// -------------------------------------------------------------------
export interface Workspace {
  workspace_id: number;
  id: number;
  name: string;
  slug: string;
  plan_id: number;
  description: string;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

//req.user
export interface User {
  id: number;
  email: string;
  role: string;
}

// -------------------------------------------------------------------
// Shape of a workspace member row coming back from DB
// -------------------------------------------------------------------
export interface WorkspaceMember {
  id: number;
  workspace_id: number;
  user_id: number;
  role_id: number;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

//------------------------------------------------------------
// WorkSpace Invitation
//--------------------------------------------
export interface WorkspaceInvitation {
  role_id: number;
  id?: number;
  workspace_id: number;
  email: string;
  role?: string;
  invited_by: number;
  status_id: number;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date | null;
}

//---------------------------
// activity log
//-----------------------
export interface ActivityLog {
  id?: number;
  task_id?: number;
  actor_id: number;
  event_type: string;
  old_value_json?: {};
  new_value_json?: {};
}

// //------------------------------------------------------------
// // UserData
// //---------------------------------------------

// export interface UserData {
//   id: number;
//   email: string;
//   first_name: string;
//   last_name: string;
// }
