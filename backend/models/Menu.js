const mongoose = require('mongoose');

const MenuSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String },
  description: { type: String },
  category: { type: String, default: 'General' }
}, { timestamps: true });

module.exports = mongoose.model('Menu', MenuSchema);
