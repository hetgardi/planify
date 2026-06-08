import { Request, Response } from "express";

export class AuthViewController {
  login = (req: Request, res: Response) => {
    return res.render("./auth/login");
  };
  register = (req: Request, res: Response) => {
    return res.render("auth/register");
  };

  /* 
  email = (req: Request, res: Response) => {
    const slug: string = req.params.slug + "";
    return res.render("auth/email", { slug: slug });
  };
  
  verify = (req: Request, res: Response) => {
    const token = req.params.token;
    return res.render("auth/verification", { token: token });
  };

  forgetPassword = (req: Request, res: Response) => {
    return res.render("auth/forget-password");
  };

  resetPassword = (req: Request, res: Response) => {
    const username = req.query.username;
    return res.render("auth/reset-password", { username: username });
  }; */
}
