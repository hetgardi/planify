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

  async getOtp(email: string){
    const query1 = `SELECT * FROM users WHERE email = ?`;
    const [rows1] = await pool.execute<IUser[]>(query1, [email]);
    console.log("rows1 ",rows1);
    const userId = rows1[0].id;
    const query = `SELECT *
      FROM forget_password
      WHERE user_id = 43
      ORDER BY id DESC
      LIMIT 1;`
    const [rows] = await pool.execute<IUser[]>(
      query, [userId]
    );
    console.log(rows[0])
    return rows[0];
  }

  async update(user_id: number, hashedRefreshToken: string) {
    const query = `update users set refresh_token = ? where id = ?;`
    const [rows] = await pool.execute<ResultSetHeader>(
      query, [hashedRefreshToken, user_id]
    )
    console.log("update result:", rows);

    return rows;
  }

  async updatePassword(userPassword: string, email: string) {
    const query = "update users set password_hash = ?,refresh_token = null where email = ?;"
    console.log('user hashed password id ',userPassword,'email is ',email);
    
    const [rows] = await pool.query<RowDataPacket[]>(query, [userPassword, email])
    return rows;
  }

  async findById(id: number): Promise<IUser | null> {
    const query = `SELECT id, first_name, last_name, email, password_hash, created_at, updated_at, refresh_token, deleted_at
       FROM users
       WHERE id = ? and deleted_at is null
       LIMIT 1`
    const [rows] = await pool.execute<IUser[]>(
      query, [id]
    );

    return rows[0] ?? null;
  }

  async logout(userId: number): Promise<void> {
    const query = `update users set refresh_token = null where id = ?;`
    const [rows] = await pool.execute<ResultSetHeader>(
      query, [userId]
    );
    console.log("logout result:", rows);
  }

  // async findRefreshToken(userId: number): Promise<string | null> {
  //   const query = `SELECT refresh_token FROM users WHERE id = ? LIMIT 1`
  //   const [rows] = await pool.execute<RowDataPacket[]>(
  //     query, [userId]
  //   );

  //   return rows[0]?.refresh_token ?? null;
  // }

  async findByEmail(email: string): Promise<IUser | null> {
    console.log("login email: ", email)
    const [rows] = await pool.execute<IUser[]>(
      `SELECT id, first_name, last_name, email, password_hash,role_id, created_at, updated_at, refresh_token, deleted_at
       FROM users
       WHERE email = ? and deleted_at is null
       LIMIT 1`,
      [email]
    );
    console.log('row is',rows);
    
    return rows[0] ?? null;
  }

  async otpdetails(id: number) {
    const query = "select * from forget_password where user_id = ? order by id desc limit 1;";
    const [rows] = await pool.execute<RowDataPacket[]>(query, [id]);
        
    // console.log(rows);
    return rows[0] ?? null;
  }
}
