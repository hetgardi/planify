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
  id: number;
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
  refresh_token?: string;
  createdAt: Date;
  updatedAt: Date;
  deleted_at: Date;
}

export interface CreateUserInput {
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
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
