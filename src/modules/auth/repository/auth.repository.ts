import { RowDataPacket } from "mysql2";
import { InternalServerException } from "../../../common/helpers/response/http-exception";
import connectionPool from "../../../database/mysql/client";
import { IAuthGoogleRegisterUser, IUser } from "../interfaces/auth.interface";

export class AuthRepository {
  async getUserByEmail(email: string): Promise<IUser | null> {
    try {
      const [rows] = await connectionPool.execute<IUser[]>(
        `SELECT * FROM users WHERE email = ? LIMIT 1`,
        [email],
      );
      return rows[0] ?? null;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during fetching user.",
      );
    }
  }

  async updatePassword(email: string, passwordHash: string): Promise<void> {
    try {
      const user = await this.getUserByEmail(email);
      if (!user) {
        throw new Error("User not found");
      }
      await connectionPool.execute(
        `UPDATE users SET password_hash = ? WHERE id = ?`,
        [passwordHash, user.id],
      );
      await connectionPool.execute(
        `UPDATE forget_password SET is_password_changed = TRUE WHERE user_id = ? AND is_password_changed = FALSE`,
        [user.id],
      );
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during password update.",
      );
    }
  }

  async generateOtpAndSet(email: string): Promise<string> {
    try {
      const user = await this.getUserByEmail(email);
      if (!user) {
        throw new Error("User not found");
      }
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expirationTime = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
      await connectionPool.execute(
        `INSERT INTO forget_password (user_id, otp, expiration_time, is_password_changed)
         VALUES (?, ?, ?, FALSE)`,
        [user.id, otp, expirationTime],
      );
      return otp;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during OTP generation.",
      );
    }
  }

  async verifyOtp(email: string, otp: string): Promise<boolean> {
    try {
      const user = await this.getUserByEmail(email);
      if (!user) {
        return false;
      }
      const [rows] = await connectionPool.execute<RowDataPacket[]>(
        `SELECT id FROM forget_password
         WHERE user_id = ? AND otp = ? AND is_password_changed = FALSE AND expiration_time > NOW()
         ORDER BY created_at DESC
         LIMIT 1`,
        [user.id, otp],
      );
      return rows.length > 0;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during OTP verification.",
      );
    }
  }
}
