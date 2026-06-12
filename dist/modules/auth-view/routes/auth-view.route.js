"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthViewRoutes = void 0;
const express_1 = require("express");
const auth_view_controller_1 = require("../controllers/auth-view.controller");
const passport_1 = __importDefault(require("passport"));
class AuthViewRoutes {
    constructor() {
        this.path = "/";
        this.router = (0, express_1.Router)();
        this.controller = new auth_view_controller_1.AuthViewController();
        this.initializeRoutes();
    }
    initializeRoutes() {
        this.router.get("/login", this.controller.login);
        this.router.get("/register", this.controller.register);
        this.router.get("/forget-password", this.controller.forgetPassword);
        this.router.get("/reset-password", this.controller.resetPassword);
        this.router.get("/auth/google", passport_1.default.authenticate("google", { scope: ["profile", "email"] }));
        // 🛬 Google OAuth callback route
        this.router.get("/auth/google/callback", passport_1.default.authenticate("google", {
            session: false,
            failureRedirect: "/login",
        }), (req, res) => {
            return res.redirect("/dashboard");
            /*         generalResponse({ req, res, data: req.user, message: 'User Logged In Successfully !', statusCode: HttpStatus.OK }); */
        });
        /*
        this.router.get("/email/:slug", this.controller.email);
        this.router.get("/register", this.controller.register);
        this.router.get("/verify/:token", this.controller.verify);
        this.router.get("/forget-password", this.controller.forgetPassword);
        this.router.get("/reset-password", this.controller.resetPassword);
        */
    }
}
exports.AuthViewRoutes = AuthViewRoutes;
