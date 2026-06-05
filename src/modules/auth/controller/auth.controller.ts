/**
 * modules/auth/controller/auth.controller.ts — Auth Controller
 *
 * Handles authentication endpoints: login, register, token refresh, password reset.
 * Thin layer — extracts input, calls AuthService, returns response.
 *
 * Typical endpoints:
 *   POST /auth/register — create new user account
 *   POST /auth/login — authenticate and return JWT tokens
 *   POST /auth/refresh — refresh access token using refresh token
 *   POST /auth/forgot-password — initiate password reset flow
 *   POST /auth/reset-password — complete password reset
 *   POST /auth/logout — invalidate tokens (if using token blacklisting)
 */

import { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { AuthService } from '../services/auth.service';
import { HttpStatus } from '../../../common/constants/http.constants';
import jwt from "jsonwebtoken";

export class AuthController {
  private authService = new AuthService();
  showRegister(req: Request, res: Response): void {
    // if (req.authUser) {
    //   res.redirect('/dashboard');
    //   return;
    // }
    res.send("hello")
    // res.render('auth/register', {
    //   title: 'Create account'
    // });
  }

  showForgetPassword(req: Request, res: Response): void {
    res.render('forgetPasswordPage');
  }

  register = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);
    generalResponse({ req, res, data: result, message: 'Registration successful', statusCode: HttpStatus.CREATED });
  });

    sendOtp = async (
        req: Request,
        res: Response
    ) => {
        try {
            const email = req.body.email;

            const result =
                await this.authService.sendOtp(email);

            return res.status(200).json({
                status: "success",
                message:
                    "OTP sent to your registered email id.",
                data: result.user,
                email: result.email,
                otp: result.otp
            });
        } catch (error) {
            return res.status(400).json({
                status: "error",
                message:
                    error instanceof Error
                        ? error.message
                        : "Something went wrong."
            });
        }
    };

    resetPasswordPage = async (
        req: Request,
        res: Response
    ) => {
        try {
            const result =
                await this.authService.getResetPasswordPage(
                    req.params.token
                );

            if (!result.otp) {
                return res.status(401).render(
                    "auth/resetPassword",
                    {
                        email: result.email,
                        otp: "Cannot generate OTP now"
                    }
                );
            }

            return res.status(200).render(
                "auth/resetPassword",
                {
                    email: result.email,
                    otp: result.otp
                }
            );
        } catch (error) {
            return res.status(401).json({
                message:
                    error instanceof Error
                        ? error.message
                        : "Invalid request"
            });
        }
    };

    resetPassword = async (
        req: Request,
        res: Response
    ) => {
        try {
            await this.authService.resetPassword(
                req.params.token,
                req.body.newPassword,
                req.body.otp
            );

            return res.redirect(
                "/api/v1/auth/login"
            );
        } catch (error) {
            return res.status(401).json({
                message:
                    error instanceof Error
                        ? error.message
                        : "Invalid try",
            });
        }
    };

  // login = catchAsync(async (req: Request, res: Response) => {
  //   const result = await this.authService.login(req.body);
  //   generalResponse({ req, res, data: result, message: 'Login successful' });
  // });

  // refreshToken = catchAsync(async (req: Request, res: Response) => {
  //   const result = await this.authService.refreshToken(req.body.refreshToken);
  //   generalResponse({ req, res, data: result, message: 'Token refreshed' });
  // });

  // forgotPassword = catchAsync(async (req: Request, res: Response) => {
  //   await this.authService.forgotPassword(req.body.email);
  //   generalResponse({ req, res, message: 'Password reset email sent' });
  // });

  // resetPassword = catchAsync(async (req: Request, res: Response) => {
  //   await this.authService.resetPassword(req.body.token, req.body.password);
  //   generalResponse({ req, res, message: 'Password reset successful' });
  // });
}
// import { Request, Response } from 'express';
// import { env } from '../../../config/env';
// import { catchAsync } from '../../../common/helpers/catch-async';
// import { generalResponse } from '../../../common/helpers/response/general-response';
// import { HttpStatus } from '../../../common/constants/http.constants';
// import { AuthService } from '../services/auth.service';
// import { LoginInput, RegisterInput } from '../validation/auth.validation';

// export class AuthController {
//   private readonly authService = new AuthService();

//   showRegister(req: Request, res: Response): void {
//     if (req.authUser) {
//       res.redirect('/dashboard');
//       return;
//     }

//     res.render('auth/register', {
//       title: 'Create account'
//     });
//   }

//   showLogin(req: Request, res: Response): void {
//     if (req.authUser) {
//       res.redirect('/dashboard');
//       return;
//     }

//     res.render('auth/login', {
//       title: 'Login'
//     });
//   }

//   register = catchAsync(async (req: Request, res: Response): Promise<void> => {
//     const result = await this.authService.register(req.body as RegisterInput);
//     this.setAuthCookie(res, result.accessToken);

//     redirectOrJson({
//       req,
//       res,
//       statusCode: 201,
//       message: 'Account created successfully',
//       data: result,
//       redirectTo: '/dashboard'
//     });
//   });

//   login = catchAsync(async (req: Request, res: Response): Promise<void> => {
//     const result = await this.authService.login(req.body as LoginInput);
//     this.setAuthCookie(res, result.accessToken);

//     redirectOrJson({
//       req,
//       res,
//       message: 'Logged in successfully',
//       data: result,
//       redirectTo: '/dashboard'
//     });
//   });

//   logout(req: Request, res: Response): void {
//     res.clearCookie(env.JWT_COOKIE_NAME);

//     if (wantsJson(req)) {
//       sendJson({
//         req,
//         res,
//         message: 'Logged out successfully'
//       });
//       return;
//     }

//     res.redirect('/auth/login');
//   }

//   private setAuthCookie(res: Response, token: string): void {
//     res.cookie(env.JWT_COOKIE_NAME, token, {
//       httpOnly: true,
//       sameSite: 'lax',
      
//       secure: env.NODE_ENV === 'production',
//       maxAge: 1000 * 60 * 60 * 24
//     });
//   }
// }
// import type { Request, Response } from 'express';
// import { catchAsync } from '../../../common/helpers/catch-async';
// import { register } from '../services/auth.service';
// import { HttpStatus } from '../../../common/constants/http.constants';

// export const getSignup = (req: Request, res: Response) => {
//     return res.status(HttpStatus.OK).render("auth/signup", {
//         isLoggedIn: false,
//         errors: [],
//         oldInput: {}
//     });
// };

// export const registerUser = 
//   async (req: Request, res: Response) => {
//     const result = await register(req.body);

//     return generalResponse({
//       req,
//       res,
//       data: result,
//       message: 'Registration successful',
//       statusCode: HttpStatus.CREATED,
//     });
//   };


// export const registerUser = catchAsync(
//     async (req: Request, res: Response) => {
//         // const {
//         //   email,
//         //   first_name,
//         //   last_name,
//         //   password_hash,
//         // } = req.body;

//         const result = await authService.register(req.body);
//         generalResponse({ req, res, data: result, message: 'Registration successful', statusCode: HttpStatus.CREATED });
//         // insert into users(email,first_name,last_name,password_hash) values ('hetgardi_developer0000@gmail.com','het','gardi','Dev@1234567');

//         // const existingByEmail = await findUserByEmail(email);
//         // if (existingByEmail) {
//         //   return res.status(409).render("auth/signup", {
//         //     isLoggedIn: false,
//         //     errors: ["Email already exists"],
//         //     oldInput: req.body,
//         //   });
//         // }

//         // const passwordHash = await bcrypt.hash(password_hash, 10);

//         // await createUser({
//         //   user_name,
//         //   user_first_name,
//         //   user_last_name,
//         //   user_email,
//         //   user_phone_number,
//         //   user_password_hash: passwordHash,
//         //   user_dob,
//         //   user_timezone: timezone,
//         //   user_bio,
//         // });

//         return res.redirect("/api/v1/auth/login");
//     },
// );

// export const AuthController =

//     register = catchAsync(async (req: Request, res: Response) => {
//         const result = await this.authService.register(req.body);
//         generalResponse({ req, res, data: result, message: 'Registration successful', statusCode: HttpStatus.CREATED });
//     });

// login = catchAsync(async (req: Request, res: Response) => {
//     const result = await this.authService.login(req.body);
//     generalResponse({ req, res, data: result, message: 'Login successful' });
// });

// refreshToken = catchAsync(async (req: Request, res: Response) => {
//     const result = await this.authService.refreshToken(req.body.refreshToken);
//     generalResponse({ req, res, data: result, message: 'Token refreshed' });
// });

// forgotPassword = catchAsync(async (req: Request, res: Response) => {
//     await this.authService.forgotPassword(req.body.email);
//     generalResponse({ req, res, message: 'Password reset email sent' });
// });

// resetPassword = catchAsync(async (req: Request, res: Response) => {
//     await this.authService.resetPassword(req.body.token, req.body.password);
//     generalResponse({ req, res, message: 'Password reset successful' });
// });
// }
