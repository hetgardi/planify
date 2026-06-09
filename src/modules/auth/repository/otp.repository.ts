import { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "../../../database/mysql/client";

export interface IUserOtp extends RowDataPacket {
  id: number;
  user_id: number;
  otp: string;
  verified: boolean;
  expires_at: Date;
  created_at: Date;
}

export class OtpRepository {

  async create(user_id: number, otp: string): Promise<void> {
    const query = `
      INSERT INTO userotp
      (user_id, otp, verified, expires_at)
      VALUES (
        ?, 
        ?, 
        false,
        DATE_ADD(NOW(), INTERVAL 5 MINUTE)
      )
    `;

    await pool.execute<ResultSetHeader>(
      query,
      [user_id, otp]
    );
  }

  async findValidOtp(
    user_id: number,
    otp: string
  ): Promise<IUserOtp | null> {

    const query = `
      SELECT *
      FROM userotp
      WHERE user_id = ?
        AND otp = ?
        AND expires_at > NOW()
      LIMIT 1
    `;

    const [rows] = await pool.execute<IUserOtp[]>(
      query,
      [user_id, otp]
    );

    return rows[0] ?? null;
  }

  async findLatestByUserId(
    user_id: number
  ): Promise<IUserOtp | null> {

    const query = `
      SELECT *
      FROM userotp
      WHERE user_id = ?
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
      DELETE FROM userotp
      WHERE user_id = ?
    `;

    await pool.execute<ResultSetHeader>(
      query,
      [user_id]
    );
  }
}