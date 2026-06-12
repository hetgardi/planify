"use strict";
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
exports.UserRepository = void 0;
const client_1 = __importDefault(require("../../../database/mysql/client"));
class UserRepository {
    create(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
    INSERT INTO users 
    (email, first_name, last_name, password_hash) 
    VALUES (?, ?, ?, ?)
  `;
            const [result] = yield client_1.default.execute(query, [
                input.email,
                input.first_name,
                input.last_name,
                input.password_hash
            ]);
            const user = yield this.findById(result.insertId);
            if (!user) {
                throw new Error('User creation failed');
            }
            return user;
        });
    }
    update(user_id, hashedRefreshToken) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `update users set refresh_token = ? where id = ?;`;
            const [rows] = yield client_1.default.execute(query, [hashedRefreshToken, user_id]);
            console.log("update result:", rows);
            return rows;
        });
    }
    updatePassword(userPassword, email) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = "update users set password_hash = ?,refresh_token = null where email = ?;";
            const [rows] = yield client_1.default.query(query, [userPassword, email]);
            return rows;
        });
    }
    findById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `SELECT id, first_name, last_name, email, password_hash, created_at, updated_at, refresh_token
       FROM users
       WHERE id = ?
       LIMIT 1`;
            const [rows] = yield client_1.default.execute(query, [id]);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    // async findRefreshToken(userId: number): Promise<string | null> {
    //   const query = `SELECT refresh_token FROM users WHERE id = ? LIMIT 1`
    //   const [rows] = await pool.execute<RowDataPacket[]>(
    //     query, [userId]
    //   );
    //   return rows[0]?.refresh_token ?? null;
    // }
    findByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const [rows] = yield client_1.default.execute(`SELECT id, first_name, last_name, email, password_hash, created_at, updated_at, refresh_token
       FROM users
       WHERE email = ?
       LIMIT 1`, [email]);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    otpdetails(id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = "select * from forget_password where user_id = ? order by id desc limit 1;";
            const [rows] = yield client_1.default.execute(query, [id]);
            // console.log(rows);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
}
exports.UserRepository = UserRepository;
