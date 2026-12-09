import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';

export class ProductService {
  static async get(filter) {
    const ProductModel = getDependency('ProductModel');
    const { page = 1, limit = 20, search, ...query } = filter;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      ProductModel.find(query).populate('category').skip(skip).limit(parseInt(limit)),
      ProductModel.countDocuments(query),
    ]);
    return { data, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getById(id) {
    const ProductModel = getDependency('ProductModel');
    return await ProductModel.findById(id).populate('category');
  }

  static async create(data) {
    if (!data.name) throw new InvalidArgumentException('Falta el parámetro name.');
    if (!data.price && data.price !== 0) throw new InvalidArgumentException('Falta el parámetro price.');
    if (!data.sku) throw new InvalidArgumentException('Falta el parámetro sku.');
    if (!data.category) throw new InvalidArgumentException('Falta el parámetro category.');

    const ProductModel = getDependency('ProductModel');
    const existing = await ProductModel.findOne({ sku: data.sku });
    if (existing) throw new InvalidArgumentException('Ese código de producto ya existe.');

    if (!data.stock) data.stock = 0;

    const doc = new ProductModel(data);
    await doc.save();
    return doc;
  }

  static async update(id, data) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const ProductModel = getDependency('ProductModel');
    if (data.sku) {
      const existing = await ProductModel.findOne({ sku: data.sku, _id: { $ne: id } });
      if (existing) throw new InvalidArgumentException('Ese código de producto ya existe.');
    }
    const doc = await ProductModel.findByIdAndUpdate(id, { $set: data }, { new: true }).populate('category');
    if (!doc) throw new InvalidArgumentException('Producto no encontrado.');
    return doc;
  }

  static async delete(id) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const SaleModel = getDependency('SaleModel');
    const sales = await SaleModel.countDocuments({ 'items.product': id });
    if (sales > 0) throw new InvalidArgumentException('No se puede eliminar porque tiene ventas asociadas.');
    const ProductModel = getDependency('ProductModel');
    const doc = await ProductModel.findByIdAndDelete(id);
    if (!doc) throw new InvalidArgumentException('Producto no encontrado.');
  }
}
