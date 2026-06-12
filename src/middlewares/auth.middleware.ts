/**
 * middlewares/auth.middleware.ts — JWT Authentication Middleware
 *
 * Verifies the Bearer token from the Authorization header.
 * On success, populates req.authUser with the decoded token payload.
 * On failure, throws UnauthorizedException.
 *
 * Usage in routes:
 *   this.router.get('/profile', authMiddleware, this.controller.getProfile);
 *
 * The decoded user object is available as req.authUser in controllers.
 * See src/types/express.d.ts for the type declaration merge.
 */

// import { Request, Response, NextFunction } from 'express';
// import jwt from 'jsonwebtoken';
// import { env } from '../config';
// import { UnauthorizedException } from '../common/helpers/response/http-exception';

// export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
//   const authHeader = req.headers.authorization;

//   if (!authHeader || !authHeader.startsWith('Bearer ')) {
//     throw new UnauthorizedException('No token provided');
//   }

//   const token = authHeader.split(' ')[1];

//   try {
//     const decoded = jwt.verify(token, env.JWT_SECRET);
//     req.authUser = decoded as any; // Type this properly based on your user model
//     next();
//   } catch (error) {
//     throw new UnauthorizedException('Invalid or expired token');
//   }
// }

import { Request, Response, NextFunction } from "express";
import { ObjectSchema } from "joi";
import passport from "passport";

export class ValidationMiddleware {
    static validate(
        schema: ObjectSchema,
        property: "body" | "params" | "query" = "body"
    ) {
        return (
            req: Request,
            res: Response,
            next: NextFunction
        ) => {
            const data = req[property];

            const { error, value } = schema.validate(data, {
                abortEarly: false,
                stripUnknown: true,
            });

            if (error) {
                return res.status(400).json({
                    status: "error",
                    message: "Validation failed",
                    errors: error.details.map(
                        (err) => err.message
                    ),
                });
            }

            req[property] = value;

            next();
        };
    }
}


export class AuthMiddleware {
    static authenticateAccessToken() {
        // console.log("hello from passport middleware");
        
        return passport.authenticate(
            "access-token",
            { session: false }
        );
    }

    static authenticateRefreshToken() {
        return passport.authenticate(
            "refresh-token",
            { session: false }
        );
    }

    static authenticateForgotPasswordToken() {
        return passport.authenticate(
            "forget-password-token",
            { session: false }
        );
    }
}
