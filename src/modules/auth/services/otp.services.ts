import crypto from "crypto";
import { ConflictException, UnauthorizedException } from "../../../common/helpers/response/http-exception";
import { UserRepository } from "../../user/repository/user.repository";
import { OtpRepository } from "../repository/otp.repository";

export class OtpService {

  private userRepo = new UserRepository();
  private otpRepo = new OtpRepository();

  async generateOtp(email: string): Promise<string> {
    const user = await this.userRepo.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException("Invalid email");
    }

    const existingOtp = await this.otpRepo.findLatestByUserId(user.id);

    if (
      existingOtp &&
      new Date(existingOtp.expiration_time) > new Date()
    ) {
      throw new ConflictException("OTP already sent. Please wait.");
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    await this.otpRepo.create(user.id, otp);

    return otp;
  }

  async verifyOtp(
    email: string,
    enteredOtp: string
  ): Promise<boolean> {
    const user = await this.userRepo.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException("Invalid email");
    }

    const otpRecord = await this.otpRepo.verifyOtp(
      user.id,
      enteredOtp
    );

    if (!otpRecord) {
      return false;
    }

    return true;
  }
}
