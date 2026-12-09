import mongoose from 'mongoose';
import config from './config.js';
import bcrypt from 'bcrypt';
import UserTypeModel from './models/userType.js';
import UserModel from './models/user.js';
import CategoryModel from './models/category.js';
import ProductModel from './models/product.js';
import CustomerModel from './models/customer.js';
import SaleModel from './models/sale.js';

async function seed() {
  await mongoose.connect(config.dbConnection);
  console.log('Conectado a MongoDB');

  await Promise.all([
    SaleModel.deleteMany({}),
    ProductModel.deleteMany({}),
    CategoryModel.deleteMany({}),
    CustomerModel.deleteMany({}),
    UserModel.deleteMany({}),
    UserTypeModel.deleteMany({}),
  ]);
  console.log('Base de datos limpiada');

  const userTypeAdmin = await UserTypeModel.create({ name: 'Administrador', description: 'Acceso total al sistema' });
  const userTypeVendedor = await UserTypeModel.create({ name: 'Vendedor', description: 'Puede gestionar ventas y clientes' });
  const userTypeEmpleado = await UserTypeModel.create({ name: 'Empleado', description: 'Acceso básico de consulta' });
  console.log('Tipos de usuario creados');

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'admin',
    hashedPassword: bcrypt.hashSync('admin', 10),
    fullName: 'Administrador del Sistema',
    email: 'admin@merceria.com',
    userType: userTypeAdmin._id,
    roles: ['admin'],
    status: 'activo',
  });

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'vendedor',
    hashedPassword: bcrypt.hashSync('vendedor', 10),
    fullName: 'Vendedor Principal',
    email: 'vendedor@merceria.com',
    userType: userTypeVendedor._id,
    roles: ['vendedor'],
    status: 'activo',
  });

  await UserModel.create({
    uuid: crypto.randomUUID(),
    username: 'empleado',
    hashedPassword: bcrypt.hashSync('empleado', 10),
    fullName: 'Empleado de Mostrador',
    email: 'empleado@merceria.com',
    userType: userTypeEmpleado._id,
    roles: ['empleado'],
    status: 'activo',
  });
  console.log('Usuarios creados (admin/admin, vendedor/vendedor, empleado/empleado)');

  const catHilos = await CategoryModel.create({ name: 'Hilos', description: 'Hilos de coser y bordar' });
  const catBotones = await CategoryModel.create({ name: 'Botones', description: 'Botones de distintos materiales y tamaños' });
  const catAgujas = await CategoryModel.create({ name: 'Agujas y alfileres', description: 'Agujas de coser, tejer y alfileres' });
  const catCierres = await CategoryModel.create({ name: 'Cierres', description: 'Cierres metálicos, de nylon e invisibles' });
  const catCintas = await CategoryModel.create({ name: 'Cintas y puntillas', description: 'Cintas, puntillas y bies' });
  const catLanas = await CategoryModel.create({ name: 'Lanas', description: 'Lanas y ovillos para tejer' });
  const catAcc = await CategoryModel.create({ name: 'Accesorios de costura', description: 'Tijeras, centímetros y herramientas de costura' });
  console.log('Categorías creadas');

  await ProductModel.create([
    { name: 'Hilo de algodón blanco 100 m', description: 'Carretel de hilo 100% algodón para costura general', price: 1200, stock: 60, category: catHilos._id, sku: 'HIL-001' },
    { name: 'Hilo poliéster negro 500 m', description: 'Cono de hilo de poliéster resistente para máquina', price: 3500, stock: 25, category: catHilos._id, sku: 'HIL-002' },
    { name: 'Hilo de bordar mouliné', description: 'Madeja de hilo mouliné de 6 cabos, colores surtidos', price: 900, stock: 4, category: catHilos._id, sku: 'HIL-003' },
    { name: 'Botones de nácar 12 mm (x10)', description: 'Blíster de 10 botones de nácar de 4 agujeros', price: 2800, stock: 30, category: catBotones._id, sku: 'BOT-001' },
    { name: 'Botones de madera 20 mm (x6)', description: 'Botones de madera natural para tejidos y abrigos', price: 2200, stock: 12, category: catBotones._id, sku: 'BOT-002' },
    { name: 'Broches a presión metálicos (x12)', description: 'Broches a presión plateados de 10 mm', price: 1800, stock: 40, category: catBotones._id, sku: 'BOT-003' },
    { name: 'Agujas de mano surtidas (x25)', description: 'Sobre de agujas de coser a mano en distintos largos', price: 1500, stock: 35, category: catAgujas._id, sku: 'AGU-001' },
    { name: 'Alfileres con cabeza de color (x100)', description: 'Caja de alfileres de acero con cabeza plástica', price: 2500, stock: 3, category: catAgujas._id, sku: 'AGU-002' },
    { name: 'Agujas para máquina universal', description: 'Pack de 5 agujas para máquina de coser, grosor 80/12', price: 3200, stock: 18, category: catAgujas._id, sku: 'AGU-003' },
    { name: 'Cierre de nylon 20 cm', description: 'Cierre de nylon común, colores surtidos', price: 700, stock: 80, category: catCierres._id, sku: 'CIE-001' },
    { name: 'Cierre invisible 50 cm', description: 'Cierre invisible para vestidos y polleras', price: 1400, stock: 10, category: catCierres._id, sku: 'CIE-002' },
    { name: 'Cierre metálico desmontable 60 cm', description: 'Cierre de bronce desmontable para camperas', price: 4800, stock: 7, category: catCierres._id, sku: 'CIE-003' },
    { name: 'Puntilla de algodón 3 cm (x metro)', description: 'Puntilla de encaje de algodón color crudo', price: 950, stock: 45, category: catCintas._id, sku: 'CIN-001' },
    { name: 'Cinta de raso 1 cm (x metro)', description: 'Cinta de raso doble faz, colores surtidos', price: 400, stock: 120, category: catCintas._id, sku: 'CIN-002' },
    { name: 'Bies de algodón (rollo 10 m)', description: 'Bies de algodón de 2 cm de ancho para terminaciones', price: 3800, stock: 2, category: catCintas._id, sku: 'CIN-003' },
    { name: 'Ovillo de lana merino 100 g', description: 'Lana merino suave ideal para prendas de bebé', price: 6500, stock: 22, category: catLanas._id, sku: 'LAN-001' },
    { name: 'Ovillo de lana acrílica 100 g', description: 'Lana acrílica económica, colores surtidos', price: 3200, stock: 14, category: catLanas._id, sku: 'LAN-002' },
    { name: 'Tijera de costura 21 cm', description: 'Tijera de acero inoxidable para cortar telas', price: 12500, stock: 9, category: catAcc._id, sku: 'ACC-001' },
    { name: 'Centímetro de costura 150 cm', description: 'Cinta métrica flexible de fibra de vidrio', price: 1600, stock: 50, category: catAcc._id, sku: 'ACC-002' },
    { name: 'Dedal metálico', description: 'Dedal de metal para costura a mano', price: 1100, stock: 16, category: catAcc._id, sku: 'ACC-003' },
  ]);
  console.log('Productos creados');

  await CustomerModel.create([
    { name: 'Juan Pérez', phone: '1145678901', email: 'juan@email.com', address: 'Av. Corrientes 1234', city: 'Buenos Aires', document: '12345678' },
    { name: 'María Gómez', phone: '3514567890', email: 'maria@email.com', address: 'Bv. San Juan 456', city: 'Córdoba', document: '87654321' },
    { name: 'Carlos López', phone: '3415678901', email: 'carlos@email.com', address: 'Calle Córdoba 789', city: 'Rosario', document: '11223344' },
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
