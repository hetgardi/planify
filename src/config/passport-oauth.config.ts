import passport from "passport";
import { Profile, VerifyCallback } from "passport-google-oauth20";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { AuthProvider } from "../../generated/prisma/enums";

import {
  IAuthGoogleRegisterUser,
  IPrismaUser,
} from "../modules/auth/interfaces/auth.interface";
import { AuthRepository } from "../modules/auth/repository/auth.repository";

export const configureGooglePassport = (): void => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: "/auth/google/callback",
      },
      async (
        accessToken: string,
        refreshToken: string,
        profile: Profile,
        done: VerifyCallback,
      ) => {
        try {
          const authRepository = new AuthRepository();
          const email = profile.emails?.[0]?.value;

          if (!email) {
            return done(new Error("Email not provided by Google"));
          }

          // Find existing user
          const existingUser: IPrismaUser | null =
            await authRepository.findByEmail(email);

          // Case 1 : If User Not Exists Then Register It
          if (!existingUser) {
            const user: IAuthGoogleRegisterUser = {
              first_name: profile.name?.givenName ?? "",
              last_name: profile.name?.familyName ?? "",
              avatar_url: profile.photos?.[0]?.value ?? null,
              email: profile.emails?.[0]?.value ?? "",
              authProvider: AuthProvider.GOOGLE,
              authProviderId: profile.id,
            };

            const newUser: IPrismaUser | null =
              await authRepository.registerByGoogle(user);

            if (newUser == null) {
              return done(null);
            }

            return done(null, newUser);
          }

          // Case 2 : If User Exists Then Login It
          /*           console.log("existing User", existingUser);  */
          return done(null, existingUser);
        } catch (error) {
          return done(error as Error);
        }
      },
    ),
  );
};
