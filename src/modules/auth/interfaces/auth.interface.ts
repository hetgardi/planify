import { AuthProvider, User } from "../../../../generated/prisma/client";

export interface IPrismaUser extends User {}

export interface IAuthGoogleRegisterUser {
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  email: string;
  authProvider: AuthProvider;
  authProviderId: string | null;
}
