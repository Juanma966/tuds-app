import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';

export class SaleService {
  static async get(filter) {
    const SaleModel = getDependency('SaleModel');
    const { page = 1, limit = 20, ...query } = filter;
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      SaleModel.find(query)
        .sort({ date: -1 })
        .populate('user', 'fullName username')
        .populate('customer', 'name')
        .populate('items.product', 'name sku')
        .skip(skip)
        .limit(parseInt(limit)),
      SaleModel.countDocuments(query),
    ]);
    return { data, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getById(id) {
    const SaleModel = getDependency('SaleModel');
    return await SaleModel.findById(id)
      .populate('user', 'fullName username')
      .populate('customer')
      .populate('items.product');
  }

  static async create(data) {
    if (!data.customer) throw new InvalidArgumentException('Falta el cliente.');
    if (!data.items || !Array.isArray(data.items) || data.items.length === 0)
      throw new InvalidArgumentException('Debe incluir al menos un producto.');

    const SaleModel = getDependency('SaleModel');
    const ProductModel = getDependency('ProductModel');

    for (const item of data.items) {
      const product = await ProductModel.findById(item.product);
      if (!product) throw new InvalidArgumentException(`Producto ${item.product} no encontrado.`);
      if (product.stock < item.quantity)
        throw new InvalidArgumentException(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`);

      item.price = product.price;
      item.subtotal = product.price * item.quantity;
    }

    const total = data.items.reduce((sum, item) => sum + item.subtotal, 0);

    const sale = new SaleModel({
      user: data.user,
      customer: data.customer,
      items: data.items,
      total,
      status: data.status || 'completada',
      notes: data.notes,
    });

    const decremented = [];
    try {
      for (const item of data.items) {
        const result = await ProductModel.findOneAndUpdate(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        if (!result) {
          throw new InvalidArgumentException(`Stock insuficiente para el producto ${item.product}.`);
        }
        decremented.push(item);
      }

      await sale.save();
      return sale;
    } catch (err) {
      for (const item of decremented) {
        await ProductModel.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
      throw err;
    }
  }

  static async delete(id) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const SaleModel = getDependency('SaleModel');
    const ProductModel = getDependency('ProductModel');

    const sale = await SaleModel.findById(id);
    if (!sale) throw new InvalidArgumentException('Venta no encontrada.');

    for (const item of sale.items) {
      await ProductModel.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }

    await SaleModel.findByIdAndDelete(id);
  }

  static async getStats() {
    const SaleModel = getDependency('SaleModel');
    const ProductModel = getDependency('ProductModel');
    const CustomerModel = getDependency('CustomerModel');
    const UserModel = getDependency('UserModel');
    const CategoryModel = getDependency('CategoryModel');
    const UserTypeModel = getDependency('UserTypeModel');

    const [salesCount, productsCount, customersCount, usersCount, categoriesCount, userTypesCount] = await Promise.all([
      SaleModel.countDocuments(),
      ProductModel.countDocuments(),
      CustomerModel.countDocuments(),
      UserModel.countDocuments(),
      CategoryModel.countDocuments(),
      UserTypeModel.countDocuments(),
    ]);

    const latestSales = await SaleModel.find()
      .sort({ date: -1 })
      .limit(5)
      .populate('user', 'fullName')
      .populate('customer', 'name');

    return {
      salesCount,
      productsCount,
      customersCount,
      usersCount,
      categoriesCount,
      userTypesCount,
      latestSales,
    };
  }
}
