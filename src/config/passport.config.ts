import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Request } from "express";
import { UserRepository } from "../modules/user/repository/user.repository";
import { log } from "node:console";

export class PassportStrategy {
  static initialize() {
    console.log("PassportStrategy.initialize called");
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    if (!process.env.JWT_REFRESH_SECRET) {
      throw new Error("JWT_REFRESH_SECRET is missing");
    }

    if (!process.env.FORGOT_PASSWORD_SECRET) {
      throw new Error("FORGOT_PASSWORD_SECRET is missing");
    }

    passport.use(
      "access_token",
      new JwtStrategy(
        {
          jwtFromRequest: PassportStrategy.accessTokenExtractor,
          secretOrKey: process.env.JWT_SECRET,
        },

        async (payload, done) => {
          try {
            // console.log("Access Token Payload:", payload);
            if (!payload.id) {
              return done(null, false);
            }
            if (!payload.email) {
              return done(null, false);
            }
            const userRepository = new UserRepository();
            const user = await userRepository.findById(payload.id);
            // console.log("User found for access token:", user);
            if (!user) {
              return done(null, false);
            }

            return done(null, payload);
          } catch (error) {
            return done(error, false);
          }
        },
      ),
    );

    passport.use(
      "refresh_token",
      new JwtStrategy(
        {
          jwtFromRequest: PassportStrategy.refreshTokenExtractor,
          secretOrKey: process.env.JWT_REFRESH_SECRET,
        },

        async (payload, done) => {
          try {
            const userRepository = new UserRepository();
            const user = await userRepository.findById(payload.id);

            if (!user) {
              return done(null, false);
            }

            return done(null, payload);
          } catch (error) {
            return done(error, false);
          }
        },
      ),
    );

    passport.use(
      "forget_password_token",
      new JwtStrategy(
        {
          jwtFromRequest: PassportStrategy.forgotPasswordTokenExtractor,
          secretOrKey: process.env.FORGOT_PASSWORD_SECRET,
        },

        async (payload, done) => {
          try {
            const userRepository = new UserRepository();
            const user = await userRepository.findById(payload.id);
            // console.log("user from repo: ", user)
            if (!user) {
              return done(null, false);
            }
            // console.log("user done");
            console.log("Forget Password Token Payload:", payload);
            
            return done(null, payload);
          } catch (error) {
            return done(error, false);
          }
        },
      ),
    );
  }

  private static accessTokenExtractor(req: Request) {
    console.log("Extracting access token from cookies:", req.cookies.access_token);
    return req.cookies?.access_token ?? null;
  }

  private static refreshTokenExtractor(req: Request) {
    console.log("Extracting refresh token from cookies:", req.cookies.refresh_token);
    return req.cookies?.refresh_token ?? null;
  }

  private static forgotPasswordTokenExtractor(req: Request) {
    // console.log("Extracting forgot password token from cookies:", req.cookies.forget_password_token);
    return req.cookies?.forget_password_token ?? null;
  }
}
