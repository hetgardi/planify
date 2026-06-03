import { Interface } from "node:readline";

export interface CreateWorkspaceData {
  user_id: number;
  name: string;
  slug: string;
  plan: "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";
}

export interface FindBySlugData {
  slug: string;
}

export interface Workspace {
  id: number;
  user_id: number;
  name: string;
  slug: string;
  plan: "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}
