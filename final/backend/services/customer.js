import { InvalidArgumentException } from '../exceptions/invalid_argument_exception.js';
import { getDependency } from '../libs/dependencies.js';

export class CustomerService {
  static async get(filter) {
    const CustomerModel = getDependency('CustomerModel');
    const { page = 1, limit = 20, search, ...query } = filter;
    if (search) query.name = { $regex: search, $options: 'i' };
    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);
    const [data, total] = await Promise.all([
      CustomerModel.find(query).skip(skip).limit(parseInt(limit)),
      CustomerModel.countDocuments(query),
    ]);
    return { data, total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / parseInt(limit)) };
  }

  static async getById(id) {
    const CustomerModel = getDependency('CustomerModel');
    return await CustomerModel.findById(id);
  }

  static async create(data) {
    if (!data.name) throw new InvalidArgumentException('Falta el parámetro name.');
    const CustomerModel = getDependency('CustomerModel');
    const doc = new CustomerModel(data);
    await doc.save();
    return doc;
  }

  static async update(id, data) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const CustomerModel = getDependency('CustomerModel');
    const doc = await CustomerModel.findByIdAndUpdate(id, { $set: data }, { new: true });
    if (!doc) throw new InvalidArgumentException('Cliente no encontrado.');
    return doc;
  }

  static async delete(id) {
    if (!id) throw new InvalidArgumentException('Falta el id.');
    const SaleModel = getDependency('SaleModel');
    const sales = await SaleModel.countDocuments({ customer: id });
    if (sales > 0) throw new InvalidArgumentException('No se puede eliminar porque tiene ventas asociadas.');
    const CustomerModel = getDependency('CustomerModel');
    const doc = await CustomerModel.findByIdAndDelete(id);
    if (!doc) throw new InvalidArgumentException('Cliente no encontrado.');
  }
}
