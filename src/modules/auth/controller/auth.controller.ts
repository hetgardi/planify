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

import type{ Request, Response } from 'express';
import { catchAsync } from '../../../common/helpers/catch-async';
import { generalResponse } from '../../../common/helpers/response/general-response';
import { AuthService } from '../services/auth.service';
import { HttpStatus } from '../../../common/constants/http.constants';
import { cookieExtractor } from '../../../utils/helpers';
import { UnauthorizedException } from '../../../common/helpers/response/http-exception';


export class AuthController {
  private authService = new AuthService();

  register = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.register(req.body);
    res.cookie("accessToken", result.accessToken)
    res.cookie("refreshToken", result.refreshToken)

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
      message: 'Login successful'});
  });

  refreshToken = catchAsync(async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken;
    
    const result = await this.authService.refreshToken(refreshToken);

    // res.cookie('refreshToken', result.refreshToken, {
    //     httpOnly: true,
    //     secure: process.env.NODE_ENV === 'production',
    //     sameSite: 'strict',
    //     maxAge: 7 * 24 * 60 * 60 * 1000, 
    //   });
    res.cookie("accessToken", result.accessToken)
    res.cookie("refreshToken", result.refreshToken)

    generalResponse({ req, res, data: result, message: 'Token refreshed' });
  });

  forgotPassword = catchAsync(async (req: Request, res: Response) => {
    const result = await this.authService.forgotPassword(req.body);
    res.cookie("forgetPasswordToken", result.forgetPasswordToken, {expires: new Date(Date.now() + (2 * 60 * 1000))}); // 2 min only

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
  });
}

