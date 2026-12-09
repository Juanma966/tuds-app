import mongoose from 'mongoose';
import config from './config.js';
import bcrypt from 'bcrypt';
import UserTypeModel from './models/userType.js';
import UserModel from './models/user.js';
import CategoryModel from './models/category.js';
import ProductModel from './models/product.js';
import CustomerModel from './models/customer.js';

async function seed() {
  await mongoose.connect(config.dbConnection);
  console.log('Conectado a MongoDB');

  const userTypeAdmin = await UserTypeModel.create({ name: 'Administrador', description: 'Acceso total al sistema' });
  const userTypeVendedor = await UserTypeModel.create({ name: 'Vendedor', description: 'Puede gestionar ventas y clientes' });
  const userTypeEmpleado = await UserTypeModel.create({ name: 'Empleado', description: 'Acceso básico de consulta' });
  console.log('Tipos de usuario creados');

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'admin',
    hashedPassword: bcrypt.hashSync('admin', 10),
    fullName: 'Administrador del Sistema',
    email: 'admin@bicicleteria.com',
    userType: userTypeAdmin._id,
    roles: ['admin'],
    status: 'activo',
  });

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'vendedor',
    hashedPassword: bcrypt.hashSync('vendedor', 10),
    fullName: 'Vendedor Principal',
    email: 'vendedor@bicicleteria.com',
    userType: userTypeVendedor._id,
    roles: ['vendedor'],
    status: 'activo',
  });

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'empleado',
    hashedPassword: bcrypt.hashSync('empleado', 10),
    fullName: 'Empleado de Mostrador',
    email: 'empleado@bicicleteria.com',
    userType: userTypeEmpleado._id,
    roles: ['empleado'],
    status: 'activo',
  });
  console.log('Usuarios creados (admin/admin, vendedor/vendedor, empleado/empleado)');

  const catLlantas = await CategoryModel.create({ name: 'Llantas', description: 'Neumáticos y cámaras para bicicleta' });
  const catCadenas = await CategoryModel.create({ name: 'Cadenas', description: 'Cadenas de transmisión' });
  const catCambios = await CategoryModel.create({ name: 'Cambios', description: 'Sistemas de cambios y desviadores' });
  const catFrenos = await CategoryModel.create({ name: 'Frenos', description: 'Sistemas de frenado' });
  const catManubrios = await CategoryModel.create({ name: 'Manubrios', description: 'Manillares y puños' });
  const catPedales = await CategoryModel.create({ name: 'Pedales', description: 'Pedales y bielas' });
  const catAcc = await CategoryModel.create({ name: 'Accesorios', description: 'Accesorios diversos' });
  console.log('Categorías creadas');

  await ProductModel.create([
    { name: 'Llanta 26"', description: 'Neumático para bicicleta montaña 26 pulgadas', price: 25000, stock: 20, category: catLlantas._id, sku: 'LLT-001' },
    { name: 'Llanta 29"', description: 'Neumático para bicicleta montaña 29 pulgadas', price: 35000, stock: 15, category: catLlantas._id, sku: 'LLT-002' },
    { name: 'Cámara 26"', description: 'Cámara de aire para llanta 26 pulgadas', price: 8000, stock: 30, category: catLlantas._id, sku: 'LLT-003' },
    { name: 'Cadena 8 velocidades', description: 'Cadena de transmisión 8 velocidades', price: 15000, stock: 10, category: catCadenas._id, sku: 'CAD-001' },
    { name: 'Cadena 10 velocidades', description: 'Cadena de transmisión 10 velocidades', price: 22000, stock: 8, category: catCadenas._id, sku: 'CAD-002' },
    { name: 'Cambio trasero Shimano', description: 'Cambio trasero Shimano Tourney', price: 45000, stock: 5, category: catCambios._id, sku: 'CAM-001' },
    { name: 'Desviador delantero', description: 'Desviador delantero Shimano', price: 28000, stock: 7, category: catCambios._id, sku: 'CAM-002' },
    { name: 'Pastillas de freno', description: 'Pastillas de freno para bicicleta', price: 6000, stock: 25, category: catFrenos._id, sku: 'FRE-001' },
    { name: 'Freno de disco', description: 'Freno de disco hidráulico', price: 55000, stock: 3, category: catFrenos._id, sku: 'FRE-002' },
    { name: 'Manubrio recto', description: 'Manubrio recto aluminio', price: 18000, stock: 12, category: catManubrios._id, sku: 'MAN-001' },
    { name: 'Puños ergonómicos', description: 'Puños ergonómicos gel', price: 12000, stock: 18, category: catManubrios._id, sku: 'MAN-002' },
    { name: 'Pedal básico', description: 'Par de pedales básicos', price: 10000, stock: 22, category: catPedales._id, sku: 'PED-001' },
    { name: 'Pedal automático', description: 'Par de pedales automáticos', price: 35000, stock: 6, category: catPedales._id, sku: 'PED-002' },
    { name: 'Timbre', description: 'Timbre clásico para bicicleta', price: 3000, stock: 50, category: catAcc._id, sku: 'ACC-001' },
    { name: 'Luz LED delantera', description: 'Luz LED delantera recargable', price: 15000, stock: 20, category: catAcc._id, sku: 'ACC-002' },
  ]);
  console.log('Productos creados');

  await CustomerModel.create([
    { name: 'Juan Pérez', phone: '3001234567', email: 'juan@email.com', address: 'Calle 1 #2-3', city: 'Bogotá', document: '12345678' },
    { name: 'María Gómez', phone: '3107654321', email: 'maria@email.com', address: 'Carrera 4 #5-6', city: 'Medellín', document: '87654321' },
    { name: 'Carlos López', phone: '3209876543', email: 'carlos@email.com', address: 'Av 7 #8-9', city: 'Cali', document: '11223344' },
  ]);
  console.log('Clientes creados');

  console.log('Seed completado exitosamente');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Error en seed:', err);
  process.exit(1);
});
