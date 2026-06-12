"use strict";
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
exports.AuthRepository = void 0;
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const client_1 = __importDefault(require("../../../database/mysql/client"));
class AuthRepository {
    getUserByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            try {
                const [rows] = yield client_1.default.execute(`SELECT * FROM users WHERE email = ? LIMIT 1`, [email]);
                return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
            }
            catch (error) {
                throw new http_exception_1.InternalServerException("Something went wrong during fetching user.");
            }
        });
    }
    updatePassword(email, passwordHash) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.getUserByEmail(email);
                if (!user) {
                    throw new Error("User not found");
                }
                yield client_1.default.execute(`UPDATE users SET password_hash = ? WHERE id = ?`, [passwordHash, user.id]);
                yield client_1.default.execute(`UPDATE forget_password SET is_password_changed = TRUE WHERE user_id = ? AND is_password_changed = FALSE`, [user.id]);
            }
            catch (error) {
                throw new http_exception_1.InternalServerException("Something went wrong during password update.");
            }
        });
    }
    generateOtpAndSet(email) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.getUserByEmail(email);
                if (!user) {
                    throw new Error("User not found");
                }
                const otp = Math.floor(100000 + Math.random() * 900000).toString();
                const expirationTime = new Date(Date.now() + 15 * 60 * 1000); // 15 mins
                yield client_1.default.execute(`INSERT INTO forget_password (user_id, otp, expiration_time, is_password_changed)
         VALUES (?, ?, ?, FALSE)`, [user.id, otp, expirationTime]);
                return otp;
            }
            catch (error) {
                throw new http_exception_1.InternalServerException("Something went wrong during OTP generation.");
            }
        });
    }
    verifyOtp(email, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const user = yield this.getUserByEmail(email);
                if (!user) {
                    return false;
                }
                const [rows] = yield client_1.default.execute(`SELECT id FROM forget_password
         WHERE user_id = ? AND otp = ? AND is_password_changed = FALSE AND expiration_time > NOW()
         ORDER BY created_at DESC
         LIMIT 1`, [user.id, otp]);
                return rows.length > 0;
            }
            catch (error) {
                throw new http_exception_1.InternalServerException("Something went wrong during OTP verification.");
            }
        });
    }
}
exports.AuthRepository = AuthRepository;
