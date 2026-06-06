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
