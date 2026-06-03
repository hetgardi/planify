import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Request } from "express";

if (!process.env.ACCESS_TOKEN_SECRET) {
    throw new Error("ACCESS_TOKEN_SECRET is missing");
}

const cookieExtractor = (req: Request) =>
    req.cookies?.access_token ?? null;

passport.use(
    "access-token",
    new JwtStrategy(
        {
            jwtFromRequest: cookieExtractor,
            secretOrKey: process.env.ACCESS_TOKEN_SECRET
        },
        async (payload, done) => {
            try {
                // fetch user from DB here

                return done(null, payload);
            } catch (error) {
                return done(error, false);
            }
        }
    )
);

const refreshTokenExtractor = (req: Request) =>
    req.cookies?.refresh_token ?? null;

passport.use(
    "refresh-token",
    new JwtStrategy(
        {
            jwtFromRequest: refreshTokenExtractor,
            secretOrKey: process.env.REFRESH_TOKEN_SECRET as string
        },
        async (payload, done) => {
            try {
                // verify refresh token exists in DB

                return done(null, payload);
            } catch (error) {
                return done(error, false);
            }
        }
    )
);