import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../../../database/mysql/client";
import { UnauthorizedException } from "../../../common/helpers/response/http-exception";

export interface IUserOtp extends RowDataPacket {
  id: number;
  user_id: number;
  otp: string;
  verified: boolean;
  expiration_time: Date;
  created_at: Date;
}

export class OtpRepository {
  async create(user_id: number, otp: string): Promise<void> {
    const query = `
      INSERT INTO forget_password
      (user_id, otp, expiration_time)
      VALUES (
        ?, 
        ?, 
        DATE_ADD(NOW(), INTERVAL 5 MINUTE)
      )
    `;

    await pool.execute<ResultSetHeader>(
      query,
      [user_id, otp]
    );
  }

  async verifyOtp(
    user_id: number,
    otp: string
  ): Promise<IUserOtp | null> {
    const query = `
      SELECT *
      FROM forget_password
      WHERE user_id = ?
      AND otp = ?
      AND expiration_time > NOW()
      AND is_password_changed = 0
      ORDER BY ID DESC
      LIMIT 1
    `;

    const [rows] = await pool.execute<IUserOtp[]>(
      query,
      [user_id, otp]
    );

    if (rows[0] && rows[0].expiration_time < new Date()) {
      throw new UnauthorizedException("Otp Has Been Expired !");
    }

    if (rows[0] && rows[0].otp != otp) {
      throw new UnauthorizedException("Otp Is Incorrect !");
    }

    if (rows[0]) {
      /*console.log(rows[0].id);*/
      const updateForgetPasswordQuery = `UPDATE forget_password SET is_password_changed = true WHERE id = ${rows[0].id};`;
      await pool.execute(updateForgetPasswordQuery);
    }

    return rows[0] ?? null;
  }

  async findLatestByUserId(
    user_id: number
  ): Promise<IUserOtp | null> {

    const query = `
      SELECT *
      FROM forget_password
      WHERE user_id = ?
      AND expiration_time > NOW()
      AND is_password_changed = 0
      ORDER BY created_at DESC
      LIMIT 1
    `;

    const [rows] = await pool.execute<IUserOtp[]>(
      query,
      [user_id]
    );

    return rows[0] ?? null;
  }

  async deleteByUserId(user_id: number): Promise<void> {
    const query = `
      DELETE FROM forget_password
      WHERE user_id = ?
    `;

    await pool.execute<ResultSetHeader>(
      query,
      [user_id]
    );
  }
}
