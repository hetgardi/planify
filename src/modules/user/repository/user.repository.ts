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

import { ResultSetHeader, RowDataPacket } from 'mysql2';
import pool from "../../../database/mysql/client";
import { type IUser, type CreateUserInput } from "../../user/interfaces/user.interface";

export class UserRepository {

  async create(input: CreateUserInput): Promise<IUser> {
    const query = `
    INSERT INTO users 
    (email, first_name, last_name, password_hash) 
    VALUES (?, ?, ?, ?)
  `;

    const [result] = await pool.execute<ResultSetHeader>(
      query,
      [
        input.email,
        input.first_name,
        input.last_name,
        input.password_hash
      ]
    );

    const user = await this.findById(result.insertId);

    if (!user) {
      throw new Error('User creation failed');
    }

    return user;
  }

  async update(user_id: number, hashedRefreshToken: string) {
    const query = `update users set refresh_token = ? where id = ?;`
    const [rows] = await pool.execute<RowDataPacket[]>(
      query, [hashedRefreshToken, user_id]
    )
    return rows[0] ?? null;
  }

  async updatePassword(userPassword: string, email: string) {
    const query = "update users set password_hash = ?,refresh_token = null where email = ?;"
    const [rows] = await pool.query<RowDataPacket[]>(query, [userPassword, email])
    return rows;
  }

  async findById(id: number): Promise<IUser | null> {
    const query = `SELECT id, first_name, last_name, email, password_hash, created_at, updated_at
       FROM users
       WHERE id = ?
       LIMIT 1`
    const [rows] = await pool.execute<IUser[]>(
      query, [id]
    );

    return rows[0] ?? null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const [rows] = await pool.execute<IUser[]>(
      `SELECT id, first_name, last_name, email, password_hash, created_at, updated_at
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [email]
    );

    return rows[0] ?? null;
  }

  async otpdetails(id: number) {
    const query = "select * from userotp where user_id = ?;"
    const [rows] = await pool.execute<RowDataPacket[]>(query, [id])
    // console.log(rows);
    return rows[0] ?? null;
  }
}

// import { type ResultSetHeader, type RowDataPacket } from "mysql2";
// import pool from "../../../database/mysql/client";
// import { type IUser } from "../../auth/interfaces/auth.interface";

// // Extends RowDataPacket so mysql2 can map the query rows correctly
// interface UserRow extends RowDataPacket, IUser {}

// export const findUserByEmail = async (
//   email: string,
// ): Promise<IUser | null> => {
//   // FIXED: Removed trailing "AND"
//   const query = "SELECT * FROM planify.users WHERE email = ?";
//   const [rows] = await pool.query<UserRow[]>(query, [email]);
//   return rows[0] ?? null;
// };

// export const createUser = async (payload: {
//   email: string;
//   first_name: string;
//   last_name: string;
//   password_hash: string;
// }): Promise<number> => {
//   // FIXED: Changed table name to planify.users and removed trailing comma after password_hash
//   const query = `
//     INSERT INTO planify.users (
//       email,
//       first_name,
//       last_name,
//       password_hash
//     ) VALUES (?, ?, ?, ?)
//   `;
//   const [result] = await pool.query<ResultSetHeader>(query, [
//     payload.email,
//     payload.first_name,
//     payload.last_name,
//     payload.password_hash,
//   ]);

//   return result.insertId;
// };
