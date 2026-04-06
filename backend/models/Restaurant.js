const mongoose = require('mongoose');

const RestaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String, required: true },
  location: { type: String, required: true },
  rating: { type: Number, default: 0 },
  cuisine: { type: [String], required: true },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', RestaurantSchema);
