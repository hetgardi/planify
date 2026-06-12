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
exports.OtpService = void 0;
const crypto_1 = __importDefault(require("crypto"));
const http_exception_1 = require("../../../common/helpers/response/http-exception");
const user_repository_1 = require("../../user/repository/user.repository");
const otp_repository_1 = require("../repository/otp.repository");
class OtpService {
    constructor() {
        this.userRepo = new user_repository_1.UserRepository();
        this.otpRepo = new otp_repository_1.OtpRepository();
    }
    generateOtp(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepo.findByEmail(email);
            if (!user) {
                throw new http_exception_1.UnauthorizedException("Invalid email");
            }
            const existingOtp = yield this.otpRepo.findLatestByUserId(user.id);
            if (existingOtp &&
                new Date(existingOtp.expiration_time) > new Date()) {
                throw new http_exception_1.ConflictException("OTP already sent. Please wait.");
            }
            const otp = crypto_1.default.randomInt(100000, 999999).toString();
            yield this.otpRepo.create(user.id, otp);
            return otp;
        });
    }
    verifyOtp(email, enteredOtp) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield this.userRepo.findByEmail(email);
            if (!user) {
                throw new http_exception_1.UnauthorizedException("Invalid email");
            }
            const otpRecord = yield this.otpRepo.verifyOtp(user.id, enteredOtp);
            if (!otpRecord) {
                return false;
            }
            return true;
        });
    }
}
exports.OtpService = OtpService;
