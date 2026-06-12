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
exports.OtpRepository = void 0;
const client_1 = __importDefault(require("../../../database/mysql/client"));
const http_exception_1 = require("../../../common/helpers/response/http-exception");
class OtpRepository {
    create(user_id, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      INSERT INTO forget_password
      (user_id, otp, expiration_time)
      VALUES (
        ?, 
        ?, 
        DATE_ADD(NOW(), INTERVAL 5 MINUTE)
      )
    `;
            yield client_1.default.execute(query, [user_id, otp]);
        });
    }
    verifyOtp(user_id, otp) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `
      SELECT *
      FROM forget_password
      WHERE user_id = ?
      ORDER BY ID DESC
      LIMIT 1
    `;
            const [rows] = yield client_1.default.execute(query, [user_id, otp]);
            if (rows[0] && rows[0].expiration_time < new Date()) {
                throw new http_exception_1.UnauthorizedException("Otp Has Been Expired !");
            }
            if (rows[0] && rows[0].otp != otp) {
                throw new http_exception_1.UnauthorizedException("Otp Is Incorrect !");
            }
            if (rows[0]) {
                /*console.log(rows[0].id);*/
                const updateForgetPasswordQuery = `UPDATE forget_password SET is_password_changed = true WHERE id = ${rows[0].id};`;
                yield client_1.default.execute(updateForgetPasswordQuery);
            }
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    findLatestByUserId(user_id) {
        return __awaiter(this, void 0, void 0, function* () {
            var _a;
            const query = `
      SELECT *
      FROM forget_password
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 1
    `;
            const [rows] = yield client_1.default.execute(query, [user_id]);
            return (_a = rows[0]) !== null && _a !== void 0 ? _a : null;
        });
    }
    deleteByUserId(user_id) {
        return __awaiter(this, void 0, void 0, function* () {
            const query = `
      DELETE FROM forget_password
      WHERE user_id = ?
    `;
            yield client_1.default.execute(query, [user_id]);
        });
    }
}
exports.OtpRepository = OtpRepository;
