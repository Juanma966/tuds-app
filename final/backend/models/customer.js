import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: String,
  email: String,
  address: String,
  city: String,
  document: { type: String, unique: true, sparse: true },
}, { timestamps: true });

export default mongoose.model('Customer', customerSchema);
