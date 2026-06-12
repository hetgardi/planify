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
exports.configureGooglePassport = void 0;
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const configureGooglePassport = () => {
    passport_1.default.use(new passport_google_oauth20_1.Strategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "/auth/google/callback",
    }, (access_token, refresh_token, profile, done) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b;
        try {
            console.log("Google Profile:", profile);
            const email = (_b = (_a = profile.emails) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.value;
            if (!email) {
                return done(new Error("Email not provided by Google"));
            }
            // Find existing user
            /* const authRepository = new AuthRepository(); */
            /* const user: IUser | null = await authRepository.findByEmail(email); */
            /*
            if (!user) {
              const user: IAuthGoogleRegisterUser = {
                first_name: profile.name?.givenName ?? "",
                last_name: profile.name?.familyName ?? "",
                avatar_url: profile.photos?.[0]?.value ?? null,
                email: profile.emails?.[0]?.value ?? "",
                authProvider: AuthProvider.GOOGLE,
                authProviderId: profile.id
              };
  
              console.log("REGISTERED");
            }
            */
            return done(null);
        }
        catch (error) {
            return done(error);
        }
    })));
};
exports.configureGooglePassport = configureGooglePassport;
