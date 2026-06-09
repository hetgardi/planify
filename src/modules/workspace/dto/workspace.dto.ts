// DTO = Data Transfer Object
// These are just TypeScript interfaces that define the shape of data

// -------------------------------------------------------------------
// What we expect in req.body when creating a workspace
// -------------------------------------------------------------------
export interface CreateWorkspaceBody {
  name: string;
}

// -------------------------------------------------------------------
// What the service receives (body + user_id from auth middleware)
// -------------------------------------------------------------------
export interface CreateWorkspaceData {
  name: string;
  user_id: number;
}

// -------------------------------------------------------------------
// Shape of a workspace row coming back from DB
// -------------------------------------------------------------------
export interface Workspace {
  id: number;
  name: string;
  slug: string;
  plan: "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

//req.user
export interface User {
  id: number;
  role: string;
}

// -------------------------------------------------------------------
// Shape of a workspace member row coming back from DB
// -------------------------------------------------------------------
export interface WorkspaceMember {
  id: number;
  workspace_id: number;
  user_id: number;
  role: "ADMIN" | "PROJECT_MANAGER" | "DEVELOPER" | "GUEST";
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

//------------------------------------------------------------
// WorkSpace Invitation
//--------------------------------------------
export interface WorkspaceInvitation {
  id?: number;
  workspace_id: number;
  email: string;
  role?: string;
  invited_by?: number;
  status?: "PENDING" | "ACCEPTED" | "DECLINED";
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date | null;
}

//------------------------------------------------------------
// UserData
//---------------------------------------------

export interface UserData {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// this is also defined.
