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
<<<<<<< HEAD
import { cookieExtractor } from '../../../utils/helpers';
import { UnauthorizedException } from '../../../common/helpers/response/http-exception';

=======
import {
  BadRequestException,
  UnauthorizedException,
} from "../../../common/helpers/response/http-exception";
import {
  User,
} from "../../workspace/dto/workspace.dto";
>>>>>>> development

export class AuthController {
  private authService = new AuthService();

  register = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);
<<<<<<< HEAD
    res.cookie("accessToken", result.accessToken)
    res.cookie("refreshToken", result.refreshToken)

=======
    res.cookie("access_token", result.accessToken)
    res.cookie("refresh_token", result.refreshToken)
    // res.cookie('refreshToken', result.refreshToken, {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === 'production',
    //   sameSite: 'strict',
    //   maxAge: 7 * 24 * 60 * 60 * 1000, 
    // });
>>>>>>> development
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
        accessToken: result.accessToken,
      },
      message: 'Registration successful',
      statusCode: HttpStatus.CREATED,
    });
<<<<<<< HEAD
=======

>>>>>>> development
  });

  login = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.login(req.body);
    res.cookie("accessToken", result.accessToken);
    res.cookie("refreshToken", result.refreshToken);
    
    generalResponse({ req, res, data: {
        user: {
          id: result.user.id,
          first_name: result.user.first_name,
          last_name: result.user.last_name,
          email: result.user.email,
          role: result.user.role,
        },
        accessToken: result.accessToken,
      },
      message: 'Login successful'
    });
  });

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
    res.cookie("forgetPasswordToken", result.forgetPasswordToken, {expires: new Date(Date.now() + (2 * 60 * 1000))}); // 2 min only

<<<<<<< HEAD
    generalResponse({ req, res, data: {otp : result.otp}, message: 'Otp Sended Successfully Check Your Email !' });
  });

  resetPassword = catchAsync(async (req: Request, res: Response) => {
    const token = cookieExtractor(req, "forgetPasswordToken");

    if (!token) {
        throw new UnauthorizedException("Otp Has Been Expired !");
    }

    const { newPassword, otp } = req.body;
    const result = this.authService.resetPassword(token, newPassword, otp);
    generalResponse({ req, res, data: result, message: 'Password Changed Successfully !' });
=======
    const result = await this.authService.forgotEmailValidate(req.body)

    generalResponse({ req, res, data: result, message: 'unique url gererated..' });
  });

  showResetPassword = catchAsync(async (req: Request, res: Response): Promise<void> => {
    // if (req.authUser) {
    //   res.redirect('/dashboard');
    //   return;
    // }
    const token = req.params.token as string
    console.log("token is", token);

    const result = await this.authService.showResetPassword(token)
    generalResponse({ req, res, data: result, message: 'unique url gererated..' });

  });

  reset_password = catchAsync(async (req: Request, res: Response) => {
    // if (req.authUser) {
    //   res.redirect('/dashboard');
    //   return;
    // }
    const token = req.params.token as string
    const { newPassword, otp } = req.body;
    console.log("token is", token);

    const result = await this.authService.resetPassword(token, newPassword, otp)
    generalResponse({ req, res, data: result, message: 'password updated' });
  });

  getRemainTime = catchAsync(async (req: Request, res: Response) => {
    const email = req.params.email as string;
    const result = await this.authService.getRemainTime(email)
    generalResponse({ req, res, data: result, message: 'unique url gererated..' });
>>>>>>> development
  });

  logout = catchAsync(async (req: Request, res: Response) => {
    const user = req.user as User | undefined;
    const user_id = user?.id;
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

