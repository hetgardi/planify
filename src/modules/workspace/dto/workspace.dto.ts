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
