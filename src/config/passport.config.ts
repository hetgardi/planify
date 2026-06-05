import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Request } from "express";

export class PassportStrategy {
    static initialize() {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        if (!process.env.JWT_REFRESH_SECRET) {
            throw new Error("JWT_REFRESH_SECRET is missing");
        }

        passport.use(
            "access-token",
            new JwtStrategy(
                {
                    jwtFromRequest: PassportStrategy.accessTokenExtractor,
                    secretOrKey: process.env.JWT_SECRET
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
                    secretOrKey: process.env.JWT_REFRESH_SECRET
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
    }

    private static accessTokenExtractor(req: Request) {
        return req.cookies?.access_token ?? null;
    }

    private static refreshTokenExtractor(req: Request) {
        return req.cookies?.refresh_token ?? null;
    }
}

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