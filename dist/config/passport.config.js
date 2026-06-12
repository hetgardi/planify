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
exports.PassportStrategy = void 0;
const passport_1 = __importDefault(require("passport"));
const passport_jwt_1 = require("passport-jwt");
const user_repository_1 = require("../modules/user/repository/user.repository");
class PassportStrategy {
    static initialize() {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }
        if (!process.env.JWT_REFRESH_SECRET) {
            throw new Error("JWT_REFRESH_SECRET is missing");
        }
        if (!process.env.FORGOT_PASSWORD_SECRET) {
            throw new Error("FORGOT_PASSWORD_SECRET is missing");
        }
        passport_1.default.use("access-token", new passport_jwt_1.Strategy({
            jwtFromRequest: PassportStrategy.accessTokenExtractor,
            secretOrKey: process.env.JWT_SECRET
        }, (payload, done) => __awaiter(this, void 0, void 0, function* () {
            try {
                if (!payload.id) {
                    return done(null, false);
                }
                if (!payload.email) {
                    return done(null, false);
                }
                if (!payload.role) {
                    return done(null, false);
                }
                const userRepository = new user_repository_1.UserRepository();
                const user = yield userRepository.findById(payload.id);
                if (!user) {
                    return done(null, false);
                }
                return done(null, payload);
            }
            catch (error) {
                return done(error, false);
            }
        })));
        passport_1.default.use("refresh-token", new passport_jwt_1.Strategy({
            jwtFromRequest: PassportStrategy.refreshTokenExtractor,
            secretOrKey: process.env.JWT_REFRESH_SECRET
        }, (payload, done) => __awaiter(this, void 0, void 0, function* () {
            try {
                const userRepository = new user_repository_1.UserRepository();
                const user = yield userRepository.findById(payload.id);
                if (!user) {
                    return done(null, false);
                }
                return done(null, payload);
            }
            catch (error) {
                return done(error, false);
            }
        })));
        passport_1.default.use("forget-password-token", new passport_jwt_1.Strategy({
            jwtFromRequest: PassportStrategy.refreshTokenExtractor,
            secretOrKey: process.env.FORGOT_PASSWORD_SECRET
        }, (payload, done) => __awaiter(this, void 0, void 0, function* () {
            try {
                const userRepository = new user_repository_1.UserRepository();
                const user = yield userRepository.findById(payload.id);
                if (!user) {
                    return done(null, false);
                }
                return done(null, payload);
            }
            catch (error) {
                return done(error, false);
            }
        })));
    }
    static accessTokenExtractor(req) {
        var _a, _b;
        return (_b = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.access_token) !== null && _b !== void 0 ? _b : null;
    }
    static refreshTokenExtractor(req) {
        var _a, _b;
        return (_b = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.refresh_token) !== null && _b !== void 0 ? _b : null;
    }
}
exports.PassportStrategy = PassportStrategy;
