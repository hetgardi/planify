"use strict";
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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const catch_async_1 = require("../../../common/helpers/catch-async");
const general_response_1 = require("../../../common/helpers/response/general-response");
const auth_service_1 = require("../services/auth.service");
const http_constants_1 = require("../../../common/constants/http.constants");
const helpers_1 = require("../../../utils/helpers");
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class AuthController {
    constructor() {
        this.authService = new auth_service_1.AuthService();
        this.register = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const result = yield this.authService.register(req.body);
            res.cookie("accessToken", result.accessToken);
            res.cookie("refreshToken", result.refreshToken);
            (0, general_response_1.generalResponse)({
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
                statusCode: http_constants_1.HttpStatus.CREATED,
            });
        }));
        this.login = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const result = yield this.authService.login(req.body);
            res.cookie("accessToken", result.accessToken);
            res.cookie("refreshToken", result.refreshToken);
            (0, general_response_1.generalResponse)({ req, res, data: {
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
        }));
        this.refreshToken = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const refreshToken = req.cookies.refresh_token;
            // console.log("refresh token is", refreshToken);
            if (!refreshToken) {
                throw new http_exception_1.UnauthorizedException("Refresh token not found");
            }
            const result = yield this.authService.refreshToken(refreshToken);
            // res.cookie('refreshToken', result.refreshToken, {
            //     httpOnly: true,
            //     secure: process.env.NODE_ENV === 'production',
            //     sameSite: 'strict',
            //     maxAge: 7 * 24 * 60 * 60 * 1000, 
            //   });
            res.cookie("access_token", result.accessToken);
            res.cookie("refresh_token", result.refreshToken);
            (0, general_response_1.generalResponse)({ req, res, data: result, message: 'Token refreshed' });
        }));
        this.forgotPassword = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const result = yield this.authService.forgotPassword(req.body);
            res.cookie("forgetPasswordToken", result.forgetPasswordToken, { expires: new Date(Date.now() + (2 * 60 * 1000)) }); // 2 min only
            (0, general_response_1.generalResponse)({ req, res, data: { otp: result.otp }, message: 'Otp Sended Successfully Check Your Email !' });
        }));
        this.resetPassword = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const token = (0, helpers_1.cookieExtractor)(req, "forgetPasswordToken");
            if (!token) {
                throw new http_exception_1.UnauthorizedException("Otp Has Been Expired !");
            }
            const { newPassword, otp } = req.body;
            const result = this.authService.resetPassword(token, newPassword, otp);
            (0, general_response_1.generalResponse)({ req, res, data: result, message: 'Password Changed Successfully !' });
        }));
        this.logout = (0, catch_async_1.catchAsync)((req, res) => __awaiter(this, void 0, void 0, function* () {
            const user = req.user;
            const user_id = user === null || user === void 0 ? void 0 : user.id;
            if (!user_id) {
                throw new http_exception_1.BadRequestException("User ID not found in request");
            }
            if (!user) {
                res.clearCookie('access_token');
                res.clearCookie('refresh_token');
                throw new http_exception_1.UnauthorizedException("Unauthorized access");
            }
            yield this.authService.logout(user.id);
            res.clearCookie('access_token');
            res.clearCookie('refresh_token');
            (0, general_response_1.generalResponse)({ req, res, message: 'Logout successful' });
        }));
    }
}
exports.AuthController = AuthController;
