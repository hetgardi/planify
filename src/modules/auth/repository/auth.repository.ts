import { InternalServerException } from "../../../common/helpers/response/http-exception";
import connectionPool from "../../../database/mysql/client";
import { IAuthGoogleRegisterUser, IUser } from "../interfaces/auth.interface";

export class AuthRepository {

  async updatePassword(email: string, passwordHash: string){
    
  }

 /*  findByEmail = async (email: string): Promise<IUser | null> => {
    try {
      const user: IUser | null = await connectionPool.query(
        "SELECT * FROM users WHERE EMAIL = ?;",
        [email]
      );

      return user;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during verification."
      );
    }
  }; */

  /* 
  registerByGoogle = async (
    newUser: IAuthGoogleRegisterUser
  ): Promise<IUser | null> => {
    try {
      const [rows]: IUser | null = await connectionPool.query(
        "INSERT INTO users(first_name, last_name, avatar_url, email, auth_provider, auth_provider_id) VALUES (?, ?, ?, ?, ?, ?);",
        [
          newUser.first_name,
          newUser.last_name,
          newUser.avatar_url,
          newUser.email,
          newUser.authProvider,
          newUser.authProviderId
        ]
      );

      return user;
    } catch (error) {
      throw new InternalServerException(
        "Something went wrong during verification."
      );
    }
  }; 
  */
}
