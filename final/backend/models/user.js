import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  uuid: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  hashedPassword: { type: String, required: true },
  fullName: { type: String, required: true },
  email: String,
  userType: { type: mongoose.Schema.Types.ObjectId, ref: 'UserType' },
  roles: [String],
  status: { type: String, enum: ['activo', 'inactivo'], default: 'activo' },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
