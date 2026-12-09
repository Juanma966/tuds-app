import { addDependency } from './libs/dependencies.js';
import { UserService } from './services/user.js';
import { LoginService } from './services/login.js';
import { UserTypeService } from './services/userType.js';
import { CategoryService } from './services/category.js';
import { ProductService } from './services/product.js';
import { CustomerService } from './services/customer.js';
import { SaleService } from './services/sale.js';
import UserModel from './models/user.js';
import UserTypeModel from './models/userType.js';
import CategoryModel from './models/category.js';
import ProductModel from './models/product.js';
import CustomerModel from './models/customer.js';
import SaleModel from './models/sale.js';

export default function configureDependencies() {
  addDependency('UserService', UserService);
  addDependency('LoginService', LoginService);
  addDependency('UserTypeService', UserTypeService);
  addDependency('CategoryService', CategoryService);
  addDependency('ProductService', ProductService);
  addDependency('CustomerService', CustomerService);
  addDependency('SaleService', SaleService);
  addDependency('UserModel', UserModel);
  addDependency('UserTypeModel', UserTypeModel);
  addDependency('CategoryModel', CategoryModel);
  addDependency('ProductModel', ProductModel);
  addDependency('CustomerModel', CustomerModel);
  addDependency('SaleModel', SaleModel);
}
