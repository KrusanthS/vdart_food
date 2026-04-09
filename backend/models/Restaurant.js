const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, default: 'Authentic local cuisine with fresh ingredients.' },
  phone: { type: String, default: '+91 98765 43210' },
  openingHours: { type: String, default: '10:00 AM - 11:00 PM' },
  rating: { type: Number, default: 0 },
  cuisine: { type: [String], required: true },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', RestaurantSchema);
