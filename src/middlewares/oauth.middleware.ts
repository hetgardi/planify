// const passport = require("passport");
// const GoogleStrategy = require("passport-google-oauth20").Strategy;
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Request, Response, NextFunction } from "express";

// export const authMiddleware = (
//   req: Request,
//   res: Response,
//   next: NextFunction
// ) => {
//   passport.use(
//     new GoogleStrategy(
//       {
//         clientID: process.env.GOOGLE_CLIENT_ID,
//         clientSecret: process.env.GOOGLE_CLIENT_SECRET,
//         callbackURL: "/auth/google/callback"
//       },
//       (accessToken: string, refreshToken: string, profile: any, done: any) => {
//         // 🗂️ In a real app, you'd save the user info to your DB here
//         console.log("Google profile:", profile);
//         done(null, profile);
//       }
//     )
//   )(req, res, next);
//   /* 
//   passport.authenticate(
//     "jwt",
//     { session: false },
//     (err: Error, user: IAuthLoginResponse, info: any) => {
//        if (err) {
//         if (req.originalUrl.startsWith("/api")) return next(err);
//         return res.redirect("/login");
//       }

//       if (!user) {
//         if (req.originalUrl.startsWith("/api")) return generalResponse({ req, res, data: null, message: info?.message || "Unauthorized access", statusCode: HttpStatus.UNAUTHORIZED});
//         return res.redirect("/login");
//       }

//       req.user = user;
//       next();
//     }
//   )(req, res, next); 
//   */
// };

// // 🚀 Serialize user into session
// passport.serializeUser((user, done) => {
//   done(null, user);
// });
// passport.deserializeUser((user, done) => {
//   done(null, user);
// });
