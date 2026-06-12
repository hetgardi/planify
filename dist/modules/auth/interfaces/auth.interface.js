"use strict";
/**
 * modules/user/interfaces/user.interface.ts — User Type Definitions
 *
 * Module-scoped TypeScript interfaces and types for the User module.
 * These define the shape of user data throughout the application.
 *
 * Keep these co-located with the module. Global interfaces
 * go in src/common/interfaces/ or src/types/.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Role = exports.AuthProvider = void 0;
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
var AuthProvider;
(function (AuthProvider) {
    AuthProvider[AuthProvider["EMAIL"] = 0] = "EMAIL";
    AuthProvider[AuthProvider["GOOGLE"] = 1] = "GOOGLE";
    AuthProvider[AuthProvider["MICROSOFT"] = 2] = "MICROSOFT";
})(AuthProvider || (exports.AuthProvider = AuthProvider = {}));
var Role;
(function (Role) {
    Role[Role["SUPERADMIN"] = 0] = "SUPERADMIN";
    Role[Role["USER"] = 1] = "USER";
})(Role || (exports.Role = Role = {}));
