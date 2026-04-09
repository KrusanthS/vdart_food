const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },  // For seller local login (hashed)
  photo: { type: String },
  role: { type: String, enum: ['user', 'admin', 'seller', 'delivery'], default: 'user' },
  // Seller-specific fields
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  phone: { type: String },
  isApproved: { type: Boolean, default: false },  // Admin must approve sellers
  address: {
    street: String,
    city: String,
    state: String,
    zip: String
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
