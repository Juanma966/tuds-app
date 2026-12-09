import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';

export class UserTypeService {
  static async get(filter) {
    const UserTypeModel = getDependency('UserTypeModel');
    const { page = 1, limit = 20, search, ...query } = filter;
    if (search) query.name = { $regex: search, $options: 'i' };
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      UserTypeModel.find(query).skip(skip).limit(parseInt(limit)),
      UserTypeModel.countDocuments(query),
    ]);
    return { data, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getById(id) {
    const UserTypeModel = getDependency('UserTypeModel');
    return await UserTypeModel.findById(id);
  }

  static async create(data) {
    if (!data.name) throw new InvalidArgumentException('Falta el parámetro name.');
    const UserTypeModel = getDependency('UserTypeModel');
    const existing = await UserTypeModel.findOne({ name: data.name });
    if (existing) throw new InvalidArgumentException('Ese tipo de usuario ya existe.');
    const doc = new UserTypeModel(data);
    await doc.save();
    return doc;
  }

  static async update(id, data) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const UserTypeModel = getDependency('UserTypeModel');
    if (data.name) {
      const existing = await UserTypeModel.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) throw new InvalidArgumentException('Ese tipo de usuario ya existe.');
    }
    const doc = await UserTypeModel.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new InvalidArgumentException('Tipo de usuario no encontrado.');
    return doc;
  }

  static async delete(id) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const UserModel = getDependency('UserModel');
    const users = await UserModel.countDocuments({ userType: id });
    if (users > 0) throw new InvalidArgumentException('No se puede eliminar porque tiene usuarios asociados.');
    const UserTypeModel = getDependency('UserTypeModel');
    const doc = await UserTypeModel.findByIdAndDelete(id);
    if (!doc) throw new InvalidArgumentException('Tipo de usuario no encontrado.');
  }
}
