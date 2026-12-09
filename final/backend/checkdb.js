import mongoose from 'mongoose';
import config from './config.js';

async function check() {
  await mongoose.connect(config.dbConnection);
  const db = mongoose.connection.db;
  const cols = await db.listCollections().toArray();
  for (const col of cols) {
    const count = await db.collection(col.name).countDocuments();
    console.log(col.name + ': ' + count);
  }
  await mongoose.disconnect();
}

check().catch(err => { console.error(err); process.exit(1); });
