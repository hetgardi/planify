import { Router } from "express";
import { Routes } from "../../../common/interfaces/routes.interface";
import { AuthViewController } from "../controllers/auth-view.controller";
import passport from "passport";

export class AuthViewRoutes implements Routes {
  path = "/";
  router = Router();
  controller = new AuthViewController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.get("/", this.controller.login);
    this.router.get("/login", this.controller.login);
    this.router.get("/register", this.controller.register);
    this.router.get("/forget-password", this.controller.forgetPassword);
    this.router.get("/email", this.controller.emailPage)
    this.router.get("/reset-password", this.controller.resetPassword);

    /*
    this.router.get(
      "/auth/google",
      passport.authenticate("google", { scope: ["profile", "email"] }),
    );

    // 🛬 Google OAuth callback route
    this.router.get(
      "/auth/google/callback",
      passport.authenticate("google", {
        session: false,
        failureRedirect: "/login",
      }),
      (req, res) => {
        return res.redirect("/dashboard/workspaces");
        //         generalResponse({ req, res, data: req.user, message: 'User Logged In Successfully !', statusCode: HttpStatus.OK });
      },
    );
    */
    
    /*   
    this.router.get("/email/:slug", this.controller.email);
    this.router.get("/register", this.controller.register);
    this.router.get("/verify/:token", this.controller.verify);
    this.router.get("/forget-password", this.controller.forgetPassword);
    this.router.get("/reset-password", this.controller.resetPassword); 
    */
  }
}
