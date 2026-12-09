import { login } from './login.js';
import { signup } from './signup.js';
import { userType } from './userType.js';
import { user } from './user.js';
import { category } from './category.js';
import { product } from './product.js';
import { customer } from './customer.js';
import { sale } from './sale.js';

export function controllers(app) {
  login(app);
  signup(app);
  userType(app);
  user(app);
  category(app);
  product(app);
  customer(app);
  sale(app);
}
