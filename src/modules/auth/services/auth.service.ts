/**
 * modules/auth/services/auth.service.ts — Auth Service
 *
 * Business logic for authentication: password hashing, JWT generation,
 * token verification, password reset flows.
 *
 * Typical responsibilities:
 *   - Hash passwords with bcrypt before storing
 *   - Generate access + refresh JWT tokens
 *   - Verify credentials during login
 *   - Handle refresh token rotation
 *   - Trigger password reset emails
 *
 * Dependencies:
 *   - bcryptjs for password hashing
 *   - jsonwebtoken for JWT operations
 *   - UserRepository for user data access
 */

import bcrypt from 'bcrypt';
import { UserRepository } from '../../user/repository/user.repository';
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from '../../../config';
import { UnauthorizedException, ConflictException } from '../../../common/helpers/response/http-exception';

// export const register = async (userData: { email: string; first_name: string; last_name: string; password: string }) => {
//     const {
//         email,
//         first_name,
//         last_name,
//         password,
//     } = userData;

//     const existingByEmail = await findUserByEmail(email);
//     if (existingByEmail) {
//         throw new ConflictException('Email already registered');
//     }

//     const password_hash = await bcrypt.hash(password, 10);

//     const newUser = await createUser({
//         email, first_name, last_name, password_hash
//     });

//     return newUser;
// };

export class AuthService {
    private userRepo = new UserRepository();

    async register(data: { first_name: string; last_name: string; email: string; password: string }) {
        const existingUser = await this.userRepo.findByEmail(data.email);
        if (existingUser) throw new ConflictException('Email already registered');

        const hashedPassword = await bcrypt.hash(data.password, 12);
        const user = await this.userRepo.create({ ...data, password_hash: hashedPassword });

        const tokens = this.generateTokens({ id: user.id, email: user.email, role: user.role });

        const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12);
        await this.userRepo.update(user.id, hashedRefreshToken);

        return { user, ...tokens };
    }

    async login(data: { email: string; password: string }) {
        const user = await this.userRepo.findByEmail(data.email);
        if (!user) throw new UnauthorizedException('Invalid credentials');

        const isMatch = await bcrypt.compare(data.password, user.password_hash);
        if (!isMatch) throw new UnauthorizedException('Invalid credentials');

        const tokens = this.generateTokens({ id: user.id, email: user.email, role: user.role });
        return { user, ...tokens };
    }

    private generateTokens(payload: JwtPayload) {
        const accessToken = jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as any });
        const refreshToken = jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any });
        const forgetPasswordToken = jwt.sign(payload, env.FORGOT_PASSWORD_SECRET, {expiresIn: env.FORGET_PASSWORD_EXPIRES_IN as any});
        return { accessToken, refreshToken };
    }

<<<<<<< HEAD
    async refreshToken(data: { refreshToken: string; }) {
        const { refreshToken } = data;
        // verify jwt refreshToken 
        let payload: JwtPayload;
        try {
            payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;
        } catch (err) {
            throw new UnauthorizedException('Invalid refresh token');
        }
        // decode payload and fetch id,email,role from it
        const user = await this.userRepo.findById(payload.id);
        if (!user) throw new UnauthorizedException('User not found');
        // verify refreshToken into db
        const isValid = await bcrypt.compare(refreshToken, user.refresh_token);
        if (!isValid) throw new UnauthorizedException('Refresh token invalid or expired');

        // generateToken()
        const tokens = this.generateTokens({ id: user.id, email: user.email, role: user.role });
        const hashedRefreshToken = await bcrypt.hash(tokens.refreshToken, 12);
        await this.userRepo.update(user.id, hashedRefreshToken);

        return {
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
            user: {
                id: user.id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
            },
        };
    }
=======

    constructor(
        private readonly authRepository: AuthRepository
    ) {}

    async sendOtp(email: string) {
        const user = await this.authRepository.getUserByEmail(email);

        if (!user) {
            throw new Error("Invalid email.");
        }

        const otp = sendOtp(email);

        if (!otp) {
            throw new Error("OTP not generated.");
        }

        return {
            user,
            email,
            otp
        };
    }

    //reset password
    async resetPassword(
        token: string,
        newPassword: string,
        otp: string
    ) {
        if (!token) {
            throw new Error("Unauthorized access");
        }
        const email = req.user.email;

        if (!email) {
            throw new Error("Unauthorized access");
        }

        const isValidOtp =
            await this.authRepository.verifyOtp(
                email,
                otp
            );

        if (!isValidOtp) {
            throw new Error("Invalid OTP");
        }

        const hashedPassword =
            await bcrypt.hash(newPassword, 10);

        await this.authRepository.updatePassword(
            email,
            hashedPassword
        );

        return true;
    }

    async getResetPasswordPage(token: string) {
        if (!token) {
            throw new Error("Unauthorized access");
        }

        // const decoded = jwt.verify(
        //     token,
        //     process.env.FORGOT_PASSWORD_SECRET!
        // ) as JwtPayload;

        if (!decoded.email) {
            throw new Error(
                "Unauthorized access or invalid token"
            );
        }

        const otp =
            await this.authRepository.generateOtpAndSet(
                decoded.email
            );

        return {
            email: decoded.email,
            otp
        };
    }

>>>>>>> ed9f49a9bcbb59885c497154c8af7be0387e6dca
}
