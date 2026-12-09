import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';

export class CategoryService {
  static async get(filter) {
    const CategoryModel = getDependency('CategoryModel');
    const { page = 1, limit = 20, search, ...query } = filter;
    if (search) query.name = { $regex: search, $options: 'i' };
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      CategoryModel.find(query).skip(skip).limit(parseInt(limit)),
      CategoryModel.countDocuments(query),
    ]);
    return { data, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getById(id) {
    const CategoryModel = getDependency('CategoryModel');
    return await CategoryModel.findById(id);
  }

  static async create(data) {
    if (!data.name) throw new InvalidArgumentException('Falta el parámetro name.');
    const CategoryModel = getDependency('CategoryModel');
    const existing = await CategoryModel.findOne({ name: data.name });
    if (existing) throw new InvalidArgumentException('Esa categoría ya existe.');
    const doc = new CategoryModel(data);
    await doc.save();
    return doc;
  }

  static async update(id, data) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const CategoryModel = getDependency('CategoryModel');
    if (data.name) {
      const existing = await CategoryModel.findOne({ name: data.name, _id: { $ne: id } });
      if (existing) throw new InvalidArgumentException('Esa categoría ya existe.');
    }
    const doc = await CategoryModel.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new InvalidArgumentException('Categoría no encontrada.');
    return doc;
  }

  static async delete(id) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const ProductModel = getDependency('ProductModel');
    const products = await ProductModel.countDocuments({ category: id });
    if (products > 0) throw new InvalidArgumentException('No se puede eliminar porque tiene productos asociados.');
    const CategoryModel = getDependency('CategoryModel');
    const doc = await CategoryModel.findByIdAndDelete(id);
    if (!doc) throw new InvalidArgumentException('Categoría no encontrada.');
  }
}
