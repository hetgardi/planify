import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Request } from "express";

export class PassportStrategy {
    static initialize() {
        if (!process.env.ACCESS_TOKEN_SECRET) {
            throw new Error("ACCESS_TOKEN_SECRET is missing");
        }

        if (!process.env.REFRESH_TOKEN_SECRET) {
            throw new Error("REFRESH_TOKEN_SECRET is missing");
        }

        passport.use(
            "access-token",
            new JwtStrategy(
                {
                    jwtFromRequest: PassportStrategy.accessTokenExtractor,
                    secretOrKey: process.env.ACCESS_TOKEN_SECRET
                },
                async (payload, done) => {
                    try {
                        // const user = await UserRepository.findById(payload.id);

                        // if (!user) {
                        //     return done(null, false);
                        // }

                        return done(null, payload);
                    } catch (error) {
                        return done(error, false);
                    }
                }
            )
        );

        passport.use(
            "refresh-token",
            new JwtStrategy(
                {
                    jwtFromRequest: PassportStrategy.refreshTokenExtractor,
                    secretOrKey: process.env.REFRESH_TOKEN_SECRET
                },
                async (payload, done) => {
                    try {
                        // Verify token exists in DB

                        return done(null, payload);
                    } catch (error) {
                        return done(error, false);
                    }
                }
            )
        );
    }

    private static accessTokenExtractor(req: Request) {
        return req.cookies?.access_token ?? null;
    }

    private static refreshTokenExtractor(req: Request) {
        return req.cookies?.refresh_token ?? null;
    }
}