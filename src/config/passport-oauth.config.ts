import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
// import {
//   AuthProvider,
//   IAuthGoogleRegisterUser,
//   IUser
// } from "../modules/auth/interfaces/auth.interface";
import { Profile } from "passport-google-oauth20";
import { NextFunction } from "express";
import { OtpRepository } from "../modules/auth/repository/otp.repository";

export const configureGooglePassport = (): void => {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        callbackURL: "/auth/google/callback",
      },
      async (
        access_token: string,
        refresh_token: string,
        profile: Profile,
        done: NextFunction,
      ) => {
        try {
          console.log("Google Profile:", profile);
          const email = profile.emails?.[0]?.value;

          if (!email) {
            return done(new Error("Email not provided by Google"));
          }


          // Find existing user
          /* const authRepository = new AuthRepository(); */
          /* const user: IUser | null = await authRepository.findByEmail(email); */

          /* 
          if (!user) {
            const user: IAuthGoogleRegisterUser = {
              first_name: profile.name?.givenName ?? "",
              last_name: profile.name?.familyName ?? "",
              avatar_url: profile.photos?.[0]?.value ?? null,
              email: profile.emails?.[0]?.value ?? "",
              authProvider: AuthProvider.GOOGLE,
              authProviderId: profile.id
            };

            console.log("REGISTERED");
          }
          */

          
          return done(null);
        } catch (error) {
          return done(error as Error);
        }
      },
    ),
  );
};
