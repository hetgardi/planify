"use strict";
/**
 * modules/auth/services/auth.service.ts — Auth Service
 *
 * Business logic for authentication: password hashing, JWT generation,
 * token verification, password reset flows.
 *
 * Typical responsibilities:
 *   - Hash passwords with bcrypt before storing
 *   - Generate access + refresh JWT tokens
 *   - Verify credentials during login
 *   - Handle refresh token rotation
 *   - Trigger password reset emails
 *
 * Dependencies:
 *   - bcryptjs for password hashing
 *   - jsonwebtoken for JWT operations
 *   - UserRepository for user data access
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const user_repository_1 = require("../../user/repository/user.repository");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../../../config");
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const otp_services_1 = require("./otp.services");
class AuthService {
    constructor() {
        this.userRepo = new user_repository_1.UserRepository();
        this.otpService = new otp_services_1.OtpService();
    }
    register(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const existingUser = yield this.userRepo.findByEmail(data.email);
            if (existingUser)
                throw new http_exception_1.ConflictException("Email already registered !");
            const hashedPassword = yield bcrypt_1.default.hash(data.password, 12);
            const user = yield this.userRepo.create(Object.assign(Object.assign({}, data), { password_hash: hashedPassword }));
            const tokens = this.generateTokens({
                id: user.id,
                email: user.email,
                role: user.role,
            });
            // const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12);
            yield this.userRepo.update(user.id, tokens.refreshToken);
            return Object.assign({ user }, tokens);
        });
    }
    login(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepo.findByEmail(data.email);
            if (!user)
                throw new http_exception_1.UnauthorizedException("Invalid Email & Password !");
            const isMatch = yield bcrypt_1.default.compare(data.password, user.password_hash);
            if (!isMatch)
                throw new http_exception_1.UnauthorizedException("Invalid Email & Password !");
            const tokens = this.generateTokens({
                id: user.id,
                email: user.email,
                role: user.role,
            });
            // const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12); it removed bcz more research needed..
            yield this.userRepo.update(user.id, tokens.refreshToken);
            return Object.assign({ user }, tokens);
        });
    }
    generateTokens(payload) {
        const accessToken = jsonwebtoken_1.default.sign(payload, config_1.env.JWT_SECRET, {
            expiresIn: config_1.env.JWT_EXPIRES_IN,
        });
        const refreshToken = jsonwebtoken_1.default.sign(payload, config_1.env.JWT_REFRESH_SECRET, {
            expiresIn: config_1.env.JWT_REFRESH_EXPIRES_IN,
        });
        return { accessToken, refreshToken };
    }
    refreshToken(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { refreshToken } = data;
            if (!refreshToken) {
                throw new http_exception_1.UnauthorizedException("Refresh Token Is Required !");
            }
            console.log("refresh token get", refreshToken);
            let payload;
            try {
                payload = jsonwebtoken_1.default.verify(refreshToken, config_1.env.JWT_REFRESH_SECRET);
                console.log("refresh token verified", refreshToken);
            }
            catch (err) {
                console.log("refresh token not verified", refreshToken);
                throw new http_exception_1.UnauthorizedException("Invalid refresh token");
            }
            const user = yield this.userRepo.findById(payload.id);
            if (!user)
                throw new http_exception_1.UnauthorizedException("User not found");
            if (!user.refresh_token) {
                throw new http_exception_1.UnauthorizedException("No refresh token found for user");
            }
            console.log("stored refresh token is", user.refresh_token);
            // const hashedIncomingRefreshToken = await bcrypt.hash(refreshToken, 12);
            if (refreshToken !== user.refresh_token) {
                console.log("refresh token does not match stored hash");
                throw new http_exception_1.UnauthorizedException("Refresh token invalid or expired");
            }
            // const isValid = await bcrypt.compare(
            //   refreshToken,
            //   user.refresh_token
            // );
            // console.log("bcrypt result:", isValid);
            // if (!isValid) {
            //   throw new UnauthorizedException("Refresh token invalid or expired");
            // }
            const tokens = this.generateTokens({
                id: user.id,
                email: user.email,
                role: user.role,
            });
            // const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12);
            // console.log("before refresh token is------ " + user.refresh_token + "given token is---- " + refreshToken + "new refresh token is---- " + hashedRefreshToken + "new token is------" + tokens.refreshToken);
            yield this.userRepo.update(user.id, tokens.refreshToken);
            return {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
                user: {
                    id: user.id,
                    email: user.email,
                    first_name: user.first_name,
                    last_name: user.last_name,
                    role: user.role,
                },
            };
        });
    }
    forgotPassword(data) {
        return __awaiter(this, void 0, void 0, function* () {
            // Step 1: Check Is User Exists With This Email Id Or Not  
            const user = yield this.userRepo.findByEmail(data.email);
            if (!user)
                throw new http_exception_1.UnauthorizedException("Invalid credentials !");
            // Step 2: Check Is Any Otp Is Active Or Not Expired Then If Not Expired Then
            const userotpdetails = yield this.userRepo.otpdetails(user.id);
            const myDate = new Date(); // current time on local server not utc.
            if (userotpdetails &&
                userotpdetails[0] &&
                userotpdetails[0].length !== 0 &&
                userotpdetails[0].expires_at > myDate) {
                throw new http_exception_1.ConflictException("Wait A Minute Otp Has Been Already Sended !");
            }
            // Step 3: Else Generate New Otp
            const otp = yield this.otpService.generateOtp(user.email);
            // Step 4: Generate Token For Verification Of User That User Has Active Session Of Forget Password 
            const payload = {
                email: user.email,
            };
            const forgetPasswordToken = jsonwebtoken_1.default.sign(payload, config_1.env.FORGOT_PASSWORD_SECRET, {
                expiresIn: config_1.env.FORGET_PASSWORD_EXPIRES_IN,
            });
            // Step 5: Returning Token And For Not Sending Email This This Time We are also sending otp also
            return {
                forgetPasswordToken: forgetPasswordToken,
                otp: otp,
            };
        });
    }
    getRemainTime(email) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!email) {
                throw new http_exception_1.UnauthorizedException("email not found");
            }
            const user = yield this.userRepo.findByEmail(email);
            // console.log("otp user is ", user);
            if (!user)
                throw new http_exception_1.UnauthorizedException("not valid email");
            const otpquery = yield this.userRepo.otpdetails(user.id);
            if (otpquery == null) {
                throw new http_exception_1.ConflictException("cannot find otp");
            }
            const expires_at = otpquery.expires_at;
            return {
                expires_at: expires_at,
            };
        });
    }
    showResetPassword(token) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!token) {
                throw new http_exception_1.UnauthorizedException("token not found");
            }
            const decode = jsonwebtoken_1.default.verify(token, config_1.env.FORGOT_PASSWORD_SECRET);
            if (!decode.email) {
                throw new http_exception_1.UnauthorizedException("email not found");
            }
            const otp = yield this.otpService.generateOtp(decode.email);
            if (!otp) {
                throw new http_exception_1.UnauthorizedException("can not able to generate otp");
            }
            return {
                email: decode.email,
                otp: otp,
            };
        });
    }
    resetPassword(token, newPassword, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            if (!token) {
                throw new http_exception_1.UnauthorizedException("invalid token");
            }
            const decode = jsonwebtoken_1.default.verify(token, config_1.env.FORGOT_PASSWORD_SECRET);
            const email = decode.email;
            if (!email) {
                throw new http_exception_1.UnauthorizedException("Invalid Credentials !");
            }
            const isValidOtp = yield this.otpService.verifyOtp(email, otp);
            if (!isValidOtp) {
                throw new http_exception_1.UnauthorizedException("Otp Is Incorrect Please Check One More Time !");
            }
            const hashedPassword = yield bcrypt_1.default.hash(newPassword, 12);
            yield this.userRepo.updatePassword(hashedPassword, email);
            return { message: "Password Changed Successfully !" };
        });
    }
    logout(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            /* await this.userRepo.logout(userId); */
            return { message: "Logged out successfully" };
        });
    }
}
exports.AuthService = AuthService;
