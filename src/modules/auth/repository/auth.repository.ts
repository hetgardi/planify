import { InternalServerException } from "../../../common/helpers/response/http-exception";
import { prisma } from "../../../database/prisma/client";
import { IAuthGoogleRegisterUser, IUser } from "../interfaces/auth.interface";

export class AuthRepository {
  findByEmail = async (email: string): Promise<IUser | null> => {
    try {
      const user: IUser | null = await prisma.user.findFirst({
        where: {
          email: email
        }
      });

      return user;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during verification."
      );
    }
  };

  registerByGoogle = async (
    newUser: IAuthGoogleRegisterUser
  ): Promise<IUser | null> => {
    try {
      const user: IUser | null = await prisma.user.create({
        data: {
          firstName: newUser.first_name,
          lastName: newUser.last_name,
          avatarUrl: newUser.avatar_url,
          email: newUser.email,
          authProvider: newUser.authProvider,
          authProviderId: newUser.authProviderId
        }
      });

      return user;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during verification."
      );
    }
  };
}
