import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { InvalidCredentialsException } from '../exceptions/invalid_credentials_exception.js';
import { getDependency } from '../libs/dependencies.js';
import bcrypt from 'bcrypt';
import config from '../config.js';
import jwt from 'jsonwebtoken';

export class LoginService {
  static async login(credentials) {
    if (!credentials
      || !credentials.username
      || !credentials.password
      || typeof credentials.username !== 'string'
      || typeof credentials.password !== 'string'
    )
      throw new InvalidArgumentException();

    const UserService = getDependency('UserService');
    const user = await UserService.getSingleOrNullByUsername(credentials.username);
    if (!user) {
      console.log(`LOGIN: Usuario "${credentials.username}" no encontrado`);
      throw new InvalidCredentialsException();
    }

    if (user.status === 'inactivo') {
      console.log(`LOGIN: Usuario "${credentials.username}" inactivo`);
      throw new InvalidCredentialsException();
    }

    if (!(await bcrypt.compare(credentials.password, user.hashedPassword))) {
      console.log(`LOGIN: Contraseña incorrecta para "${credentials.username}"`);
      throw new InvalidCredentialsException();
    }

    const token = jwt.sign(
      {
        userId: user.id,
        username: user.username,
        fullName: user.fullName,
        roles: user.roles,
      },
      config.jwtKey,
      { expiresIn: '24h' }
    );

    return {
      token,
      user: {
        uuid: user.uuid,
        username: user.username,
        fullName: user.fullName,
        roles: user.roles,
      },
    };
  }
}
