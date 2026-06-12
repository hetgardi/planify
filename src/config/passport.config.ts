import passport from "passport";
import { Strategy as JwtStrategy } from "passport-jwt";
import { Request } from "express";
import {UserRepository} from '../modules/user/repository/user.repository';

export class PassportStrategy {
    static initialize() {
        console.log("PassportStrategy.initialize called");
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        if (!process.env.JWT_REFRESH_SECRET) {
            throw new Error("JWT_REFRESH_SECRET is missing");
        }

        if(!process.env.FORGOT_PASSWORD_SECRET){
            throw new Error("FORGOT_PASSWORD_SECRET is missing");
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
                        console.log("Access Token Payload:", payload);
                        if (!payload.id) {
                            return done(null, false);
                        }
                        if (!payload.email) {
                            return done(null, false);
                        }
                        const userRepository = new UserRepository();
                        const user = await userRepository.findById(payload.id);
                        console.log("User found for access token:", user);
                        if (!user) {
                            return done(null, false);
                        }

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
                        const userRepository = new UserRepository();
                        const user = await userRepository.findById(payload.id);

                        if (!user) {
                            return done(null, false);
                        }

                        return done(null, payload);
                    } catch (error) {
                        return done(error, false);
                    }
                }
            )
        );

        passport.use(
            "forget-password-token",
            new JwtStrategy(
                {
                    jwtFromRequest: PassportStrategy.forgotPasswordTokenExtractor,
                    secretOrKey: process.env.FORGOT_PASSWORD_SECRET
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
                }
            )
        );
    }

    private static accessTokenExtractor(req: Request) {
        console.log("Extracting access token from cookies:", req.cookies);
        return req.cookies?.access_token ?? null;
    }

    private static refreshTokenExtractor(req: Request) {
        console.log("Extracting refresh token from cookies:", req.cookies); 
        return req.cookies?.refresh_token ?? null;
    }

    private static forgotPasswordTokenExtractor(req: Request) {
    return req.cookies?.forgetPasswordToken ?? null;
}
}
