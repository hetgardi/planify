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

    // console.log('existing otp is ',existingOtp,'time-', existingOtp && new Date(existingOtp.expiration_time) > new Date(),'current time is ', new Date(),'stored time is ', existingOtp?.expiration_time,'used-', existingOtp && existingOtp.is_password_changed === 0);
    

    if (
      existingOtp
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
