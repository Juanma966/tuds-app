import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;
const ALLOWED_UPDATE_FIELDS = ['fullName', 'email', 'roles', 'userType', 'status'];

function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : { ...user };
  delete obj.hashedPassword;
  delete obj.__v;
  return obj;
}

export class UserService {
  static async getSingleOrNullByUsername(username) {
    const UserModel = getDependency('UserModel');
    return await UserModel.findOne({ username }).populate('userType');
  }

  static async get(filter) {
    const UserModel = getDependency('UserModel');
    const { page = 1, limit = 20, search, ...query } = filter;
    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { fullName: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      UserModel.find(query).populate('userType').skip(skip).limit(parseInt(limit)),
      UserModel.countDocuments(query),
    ]);
    return { data: users.map(sanitizeUser), total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getByUuid(uuid) {
    const UserModel = getDependency('UserModel');
    const user = await UserModel.findOne({ uuid }).populate('userType');
    if (!user) throw new InvalidArgumentException('Usuario no encontrado.');
    return sanitizeUser(user);
  }

  static async create(user) {
    if (!user.username) throw new InvalidArgumentException('Falta el parámetro username.');
    if (!user.fullName) throw new InvalidArgumentException('Falta el parámetro fullName.');
    if (!user.password) throw new InvalidArgumentException('Falta el parámetro password.');
    if (typeof user.password !== 'string' || user.password.length < 6)
      throw new InvalidArgumentException('La contraseña debe tener al menos 6 caracteres.');

    const UserModel = getDependency('UserModel');
    const existingUser = await UserModel.findOne({ username: user.username });
    if (existingUser) throw new InvalidArgumentException('Ese usuario ya existe.');

    const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);

    const newUser = await UserModel.create({
      username: user.username,
      fullName: user.fullName,
      email: user.email,
      hashedPassword,
      uuid: crypto.randomUUID(),
      roles: user.roles || [],
      status: user.status || 'activo',
      userType: user.userType,
    });

    return sanitizeUser(newUser);
  }

  static async deleteByUuid(uuid) {
    if (!uuid) throw new InvalidArgumentException('Falta el parámetro uuid.');
    const UserModel = getDependency('UserModel');
    const user = await UserModel.findOneAndDelete({ uuid });
    if (!user) throw new InvalidArgumentException('Usuario no encontrado.');
  }

  static async updateByUuid(uuid, data) {
    if (!uuid) throw new InvalidArgumentException('Falta el parámetro uuid.');

    const update = {};
    for (const field of ALLOWED_UPDATE_FIELDS) {
      if (data[field] !== undefined) {
        update[field] = data[field];
      }
    }

    if (data.password) {
      if (typeof data.password !== 'string' || data.password.length < 6)
        throw new InvalidArgumentException('La contraseña debe tener al menos 6 caracteres.');
      update.hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    }

    if (Object.keys(update).length === 0) throw new InvalidArgumentException('No hay campos para actualizar.');

    const UserModel = getDependency('UserModel');
    const user = await UserModel.findOneAndUpdate({ uuid }, { $set: update }, { new: true });
    if (!user) throw new InvalidArgumentException('Usuario no encontrado.');
    return sanitizeUser(user);
  }
}
