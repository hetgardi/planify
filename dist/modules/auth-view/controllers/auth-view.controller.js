"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthViewController = void 0;
class AuthViewController {
    constructor() {
        this.login = (req, res) => {
            return res.render("./auth/login");
        };
        this.register = (req, res) => {
            return res.render("auth/register");
        };
        this.forgetPassword = (req, res) => {
            return res.render("auth/forget-password");
        };
        this.resetPassword = (req, res) => {
            return res.render("auth/reset-password");
        };
        /*
        resetPassword = (req: Request, res: Response) => {
          const username = req.query.username;
          return res.render("auth/reset-password", { username: username });
        }; */
    }
}
exports.AuthViewController = AuthViewController;
