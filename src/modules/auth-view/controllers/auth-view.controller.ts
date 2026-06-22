import { Request, Response } from "express";

export class AuthViewController {
  login = (req: Request, res: Response) => {
    return res.render("auth/login");
  };
  register = (req: Request, res: Response) => {
    return res.render("auth/register");
  };

  forgetPassword = (req: Request, res: Response) => {
    return res.render("auth/forget-password");
  };

  emailPage = (req: Request, res: Response) => {
    return res.render("auth/email");
  }

  resetPassword = (req: Request, res: Response) => {
    return res.render("auth/reset-password");
  };
  
  /* 
  resetPassword = (req: Request, res: Response) => {
    const username = req.query.username;
    return res.render("auth/reset-password", { username: username });
  }; */
}
