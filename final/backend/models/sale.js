import mongoose from 'mongoose';

const saleDetailSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 },
  subtotal: { type: Number, required: true },
}, { timestamps: true });

const saleSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  items: [saleDetailSchema],
  total: { type: Number, required: true },
  status: { type: String, enum: ['completada', 'pendiente', 'cancelada'], default: 'completada' },
  notes: String,
}, { timestamps: true });

export default mongoose.model('Sale', saleSchema);
