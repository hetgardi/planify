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

import type { Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { AuthService } from '../services/auth.service';
import { HttpStatus } from '../../../common/constants/http.constants';
import { cookieExtractor } from '../../../utils/helpers';
import jwt from 'jsonwebtoken';
import { BadRequestException, UnauthorizedException } from '../../../common/helpers/response/http-exception';

export class AuthController {
  private authService = new AuthService();

  register = catchAsync(async (req: Request, res: Response) => {
    console.log('controller reached with data -', req.body);

    const result = await this.authService.register(req.body);
    res.cookie("access_token", result.accessToken)
    res.cookie("refresh_token", result.refreshToken)

    generalResponse({
      req,
      res,
      data: {
        user: {
          id: result.user.id,
          first_name: result.user.first_name,
          last_name: result.user.last_name,
          email: result.user.email,
          role: result.user.role,
        },
        // accessToken: result.accessToken,
      },
      message: 'Registration successful',
      statusCode: HttpStatus.CREATED,
    });
  });

  login = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body);
    // console.log('result',result);

    res.cookie("access_token", result.accessToken);
    res.cookie("refresh_token", result.refreshToken);

    generalResponse({
      req, res, data: {
        user: {
          id: result.user.id,
          first_name: result.user.first_name,
          last_name: result.user.last_name,
          email: result.user.email,
          role: result.user.role,
        },
        // accessToken: result.accessToken,
      },
      message: 'Login successful'
    });
  });

  getMe = catchAsync(async (req: Request, res: Response) => {
    const user = req.user;

    console.log("user from getMe: ", user);
    if (!user) {
      throw new UnauthorizedException("Unauthorized access");
    }
    const data = await this.authService.getMe(user.id);
    generalResponse({ req, res, data: data, message: 'User details fetched successfully' });
  });

  getOtp = catchAsync(async (req: Request, res: Response): Promise<void> => {
    const token = req.cookies.forget_password_token;
    console.log("Forget password token from cookies:", token);
    if (!token) {
      throw new UnauthorizedException("Forget password token not found");
    }
    const decoded = jwt.verify(token, process.env.FORGOT_PASSWORD_SECRET as string);
    console.log("decoded token: ", decoded);
    if (!decoded) {
      throw new BadRequestException("Invalid token");
    }
    const email = (decoded as { email: string }).email;
    console.log("email from token: ", email);
    if (!email) {
      throw new BadRequestException("Email not found in token");
    }
    const result = await this.authService.getOtp(email);
    res.json({
      otp: result
    })
  })

  refreshToken = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refresh_token;
    // console.log("refresh token is", refreshToken);
    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token not found");
    }
    const result = await this.authService.refreshToken(refreshToken);

    // res.cookie('refreshToken', result.refreshToken, {
    //     httpOnly: true,
    //     secure: process.env.NODE_ENV === 'production',
    //     sameSite: 'strict',
    //     maxAge: 7 * 24 * 60 * 60 * 1000, 
    //   });
    res.cookie("access_token", result.accessToken)
    res.cookie("refresh_token", result.refreshToken)

    generalResponse({ req, res, data: result, message: 'Token refreshed' });
  });

  forgotPassword = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.forgotPassword(req.body);
    // console.log('Result: ', result);
    res.cookie("forget_password_token", result.forgetPasswordToken, { expires: new Date(Date.now() + (2 * 60 * 1000)),path: '/' }); // 2 min only

    // generalResponse({ req, res, data: { otp: result.otp }, message: 'Otp Sended Successfully Check Your Email !' });
    generalResponse({ req, res, data:null, message: 'Otp Sended Successfully Check Your Email !' });
  });

  // enterOtp = catchAsync(async (req: Request, res: Response) => {
  //   const result = await this.authService.enterOtp(req.body);
  //   res.cookie("otp", result.otp)
  // })

  showResetPassword = catchAsync(async (req: Request, res: Response): Promise<void> => {
    // if (req.authUser) {
    //   res.redirect('/dashboard');
    //   return;
    // }
    const token = req.params.token as string
    // console.log("token is", token);

    const result = await this.authService.showResetPassword(token)
    generalResponse({ req, res, data: result, message: 'unique url gererated..' });

  });


  reset_password = catchAsync(async (req: Request, res: Response) => {
    // if (req.authUser) {
    //   res.redirect('/dashboard');
    //   return;
    // }
    const token = req.cookies.forget_password_token as string;
    const { password, otp } = req.body;
    console.log("reset password token is", token);
    console.log("reset password password is", password);
    console.log("reset password otp is", otp);
    const result = await this.authService.resetPassword(token, password, otp);
    console.log("auth.controller result: ", result)
    generalResponse({ req, res, data: result, message: 'password updated' });
  });

  // getRemainTime = catchAsync(async (req: Request, res: Response) => {
  //   const email = req.params.email as string;
  //   const result = await this.authService.getRemainTime(email)
  //   generalResponse({ req, res, data: result, message: 'unique url gererated..' });
  //   console.log("token is", token);

  //   const result = await this.authService.resetPassword(token, newPassword, otp)
  //   generalResponse({ req, res, data: result, message: 'password updated' });
  // });

  // getRemainTime = catchAsync(async (req: Request, res: Response) => {
  //   const email = req.params.email as string;
  //   const result = await this.authService.getRemainTime(email)
  //   generalResponse({ req, res, data: result, message: 'unique url gererated..' });
  // });

  logout = catchAsync(async (req: Request, res: Response) => {
    const user = req.user;
    const user_id = user?.id;
    // console.log("user id is " + user_id);

    if (!user_id) {
      throw new BadRequestException("User ID not found in request");
    }
    if (!user) {
      res.clearCookie('access_token');
      res.clearCookie('refresh_token');
      throw new UnauthorizedException("Unauthorized access");
    }
    await this.authService.logout(user.id);
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    generalResponse({ req, res, message: 'Logout successful' });
  });
}
