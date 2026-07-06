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

import bcrypt from "bcrypt";
import { UserRepository } from "../../user/repository/user.repository";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../../../config";
import {
  UnauthorizedException,
  ConflictException,
} from "../../../common/helpers/response/http-exception";
import { OtpService } from "./otp.services";

export class AuthService {
  private userRepo = new UserRepository();
  private otpService = new OtpService();

  async register(data: {
    first_name: string;
    last_name: string;
    email: string;
    password: string;
  }) {
    const existingUser = await this.userRepo.findByEmail(data.email);
    if (existingUser) throw new UnauthorizedException("Email already registered !");

    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await this.userRepo.create({
      ...data,
      password_hash: hashedPassword,
    });

    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
    });

    // const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12);
    await this.userRepo.update(user.id, tokens.refreshToken);

    return { user, ...tokens };
  }

  async getOtp(email: string){
    console.log("service forget email: ", email)
    const row = await this.userRepo.getOtp(email);
    if(!row) throw new UnauthorizedException("Email is not valid");

    return row.otp;
  }

  async login(data: { email: string; password: string }) {
    const user = await this.userRepo.findByEmail(data.email);
    if (!user) throw new UnauthorizedException("Invalid Password or Email !");
    const isMatch = await bcrypt.compare(data.password.trim(), user.password_hash);
    if (!isMatch) throw new UnauthorizedException("Invalid Password or Email !");
    if(user.deleted_at) {
      throw new UnauthorizedException("Your Account Has Been Deleted !");
    }
     
    const tokens = this.generateTokens({
      id: user.id,
      email: user.email,
      role: user.role_id,
    });
    // const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12); it removed bcz more research needed..
    await this.userRepo.update(user.id, tokens.refreshToken);

    return { user, ...tokens };
  }
  
  async getMe(userId: number) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new UnauthorizedException("User not found");
    return {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
    };
  }

  private generateTokens(payload: JwtPayload) {
    const accessToken = jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as any,
    });
    const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN as any,
    });

    return { accessToken, refreshToken };
  }

  async refreshToken(data: { refreshToken: string }) {
    const { refreshToken } = data;
    if (!refreshToken) {
      throw new UnauthorizedException("Refresh Token Is Required !");
    }
    // console.log("refresh token get", refreshToken);

    let payload: JwtPayload;
    try {
      payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;
      // console.log("refresh token verified", refreshToken);
    } catch (err) {
      // console.log("refresh token not verified", refreshToken);
      throw new UnauthorizedException("Invalid refresh token");
    }

    const user = await this.userRepo.findById(payload.id);
    if (!user) throw new UnauthorizedException("User not found");
    if (!user.refresh_token) {
      throw new UnauthorizedException("No refresh token found for user");
    }
    // console.log("stored refresh token is", user.refresh_token);

    // const hashedIncomingRefreshToken = await bcrypt.hash(refreshToken, 12);
    if (refreshToken !== user.refresh_token) {
      // console.log("refresh token does not match stored hash");
      throw new UnauthorizedException("Refresh token invalid or expired");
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

    await this.userRepo.update(user.id, tokens.refreshToken);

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
  }

  async forgotPassword(data: { email: string }) {
    // Step 1: Check Is User Exists With This Email Id Or Not  
    const user = await this.userRepo.findByEmail(data.email);
    if (!user) throw new UnauthorizedException("Email is incorrect !");

    // Step 2: Check Is Any Otp Is Active Or Not Expired Then If Not Expired Then
    const userotpdetails = await this.userRepo.otpdetails(user.id);
    const myDate = new Date(); // current time on local server not utc.
    // console.log('is used ? ',userotpdetails?.is_password_changed);
    
    if (
      userotpdetails &&
      userotpdetails.length !== 0 &&
      userotpdetails.expires_at > myDate
    ) {
      throw new ConflictException("Wait A Minute Otp Has Been Already Sended !");
    }

    // Step 3: Else Generate New Otp
    const otp: string = await this.otpService.generateOtp(user.email);

    console.log("otp is", otp);

    // Step 4: Generate Token For Verification Of User That User Has Active Session Of Forget Password 
    const payload = {
      email: user.email,
    };

    const forgetPasswordToken = jwt.sign(payload, env.FORGOT_PASSWORD_SECRET, {
      expiresIn: env.FORGET_PASSWORD_EXPIRES_IN as any,
    });

    // Step 5: Returning Token And For Not Sending Email This This Time We are also sending otp also
    return {
      forgetPasswordToken: forgetPasswordToken,
      otp: otp,
    };
  }

  async getRemainTime(email: string) {
    if (!email) {
      throw new UnauthorizedException("email not found");
    }
    const user = await this.userRepo.findByEmail(email);
    // console.log("otp user is ", user);
    if (!user) throw new UnauthorizedException("not valid email");

    const otpquery = await this.userRepo.otpdetails(user.id);

    if (otpquery == null) {
      throw new ConflictException("cannot find otp");
    }

    const expires_at = otpquery.expires_at;

    return {
      expires_at: expires_at,
    };
  }

  async showResetPassword(token: string) {
    if (!token) {
      throw new UnauthorizedException("token not found");
    }

    const decode = jwt.verify(
      token as string,
      env.FORGOT_PASSWORD_SECRET!,
    ) as JwtPayload;
    if (!decode.email) {
      throw new UnauthorizedException("email not found");
    }

    const otp = await this.otpService.generateOtp(decode.email);

    if (!otp) {
      throw new UnauthorizedException("can not able to generate otp");
    }

    return {
      email: decode.email,
      otp: otp,
    };
  }

  async resetPassword(token: string, newPassword: string, otp: string) {
    if (!token) {
      throw new UnauthorizedException("Invalid token");
    }
    console.log("reset password token is", token);
    const decode = jwt.verify(
      token as string,
      env.FORGOT_PASSWORD_SECRET!,
    ) as JwtPayload;
    const email = decode.email;

    if (!email) {
      throw new UnauthorizedException("Email is correct !");
    }
    console.log('enaul is',email);

    const isValidOtp = await this.otpService.verifyOtp(email, otp);

    if (!isValidOtp) {
      throw new UnauthorizedException("Otp Is Incorrect. Please Check One More Time !");
    }
    console.log('password hashed starting');

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    console.log('password hashed',hashedPassword);
    
    await this.userRepo.updatePassword(hashedPassword, email);

    return { message: "Password Changed Successfully !" };
  }

  async logout(userId: number) {
    await this.userRepo.logout(userId);
    return { message: "Logged out successfully" };
  }
}
