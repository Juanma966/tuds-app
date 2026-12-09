import 'dotenv/config';

var config = {
  port: parseInt(process.env.PORT || '3000', 10),
  jwtKey: process.env.JWT_KEY || '',
  dbConnection: process.env.DB_CONNECTION || 'mongodb://127.0.0.1:27017/bicicleteria',
  cors: process.env.CORS !== 'false',
};

export default config;
