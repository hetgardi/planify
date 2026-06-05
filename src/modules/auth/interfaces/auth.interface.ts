<<<<<<< HEAD
/**
 * modules/user/interfaces/user.interface.ts — User Type Definitions
 *
 * Module-scoped TypeScript interfaces and types for the User module.
 * These define the shape of user data throughout the application.
 *
 * Keep these co-located with the module. Global interfaces
 * go in src/common/interfaces/ or src/types/.
 */

import { type ResultSetHeader, type RowDataPacket } from "mysql2";

export interface IUser extends RowDataPacket{
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar_url?: string;
  auth_provider?: 'EMAIL'|'GOOGLE'|'MICROSOFT'
  password_hash: string;
  role: 'SUPERADMIN' | 'USER';
  weekly_capacity_hours: number;
  is_active: boolean;
  last_login_at:Date;
  createdAt: Date;
  updatedAt: Date;
  deleted_at: Date;
}

// export interface ICreateUser {
//   name: string;
//   email: string;
//   password: string;
//   role?: 'user' | 'admin';
// }

// export interface IUpdateUser {
//   name?: string;
//   email?: string;
//   role?: 'user' | 'admin';
// }

// export interface IUserResponse {
//   id: string;
//   name: string;
//   email: string;
//   role: string;
//   isActive: boolean;
//   createdAt: Date;
// }
=======
export enum AuthProvider {
  EMAIL,
  GOOGLE,
  MICROSOFT
}

export enum Role {
  SUPERADMIN,
  USER
}

export interface IUser {
  id: number;
  first_name: string;
  last_name: string;
  avatar_url: string | null;

  email: string;
  password_hash: string;

  role: Role;
  weekly_capacity_hours: number;

  isActive: Boolean;
  lastLoginAt: Date | null;

  authProvider: AuthProvider;
  authProviderId: string | null;

  deletedAt: Date | null;
  updatedAt: Date;
  createdAt: Date;
}

export interface IAuthGoogleRegisterUser {
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  email: string;
  authProvider: AuthProvider;
  authProviderId: string | null;
}
>>>>>>> 7ffacdc24bdf555b238e91145f2e89267e566cc9
