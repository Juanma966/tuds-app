import mongoose from 'mongoose';

const userTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: String,
}, { timestamps: true });

export default mongoose.model('UserType', userTypeSchema);
