/**
 * modules/user/repository/user.repository.ts — User Repository
 *
 * Data access layer. Extends BaseRepository for common CRUD operations.
 * Add module-specific queries here (e.g., findByEmail, searchUsers).
 *
 * The repository is the ONLY layer that talks to the ORM/database directly.
 * Services should never import models — they go through the repository.
 *
 * Depending on your ORM choice:
 *   - Sequelize: pass the Sequelize model to BaseRepository
 *   - Prisma: use prisma.user.findMany(), etc.
 *   - Mongoose: pass the Mongoose model to BaseRepository
 */

import { type ResultSetHeader, type RowDataPacket } from "mysql2";
import pool from "../../../database/mysql/client";
import { type IUser } from "../../auth/interfaces/auth.interface";

// Extends RowDataPacket so mysql2 can map the query rows correctly
interface UserRow extends RowDataPacket, IUser {}

export const findUserByEmail = async (
  email: string,
): Promise<IUser | null> => {
  // FIXED: Removed trailing "AND"
  const query = "SELECT * FROM planify.users WHERE email = ?";
  const [rows] = await pool.query<UserRow[]>(query, [email]);
  return rows[0] ?? null;
};

export const createUser = async (payload: {
  email: string;
  first_name: string;
  last_name: string;
  password_hash: string;
}): Promise<number> => {
  // FIXED: Changed table name to planify.users and removed trailing comma after password_hash
  const query = `
    INSERT INTO planify.users (
      email,
      first_name,
      last_name,
      password_hash
    ) VALUES (?, ?, ?, ?)
  `;
  const [result] = await pool.query<ResultSetHeader>(query, [
    payload.email,
    payload.first_name,
    payload.last_name,
    payload.password_hash,
  ]);

  return result.insertId;
};
