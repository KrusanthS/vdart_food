const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Menu = require('./models/Menu');
const Order = require('./models/Order');

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vdartFood';

async function seedDummyData() {
  try {
    await mongoose.connect(DB_URI);
    console.log('✅ Connected to MongoDB for seeding dummy data');

    // 1. Get or create a sample customer
    let customer = await User.findOne({ email: 'customer@vdartfood.com' });
    if (!customer) {
      customer = new User({
        name: 'John Doe',
        email: 'customer@vdartfood.com',
        role: 'user'
      });
      await customer.save();
    }

    // 2. Clear existing orders to start fresh
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing orders');

    // 3. Find all sellers and restaurants
    const sellers = await User.find({ role: 'seller' });
    
    for (const seller of sellers) {
      if (!seller.restaurantId) continue;
      
      const restaurant = await Restaurant.findById(seller.restaurantId);
      if (!restaurant) continue;

      const menuItems = await Menu.find({ restaurantId: restaurant._id });
      if (menuItems.length === 0) continue;

      console.log(`📦 Seeding orders for restaurant: ${restaurant.name}`);

      // Create dummy orders for each seller
      // Delivered orders (revenue)
      for (let i = 0; i < 5; i++) {
        const item = menuItems[Math.floor(Math.random() * menuItems.length)];
        const qty = Math.floor(Math.random() * 3) + 1;
        const total = item.price * qty;

        const order = new Order({
          userId: customer._id,
          restaurantId: restaurant._id,
          items: [{ menuId: item._id, quantity: qty, price: item.price }],
          totalPrice: total,
          status: 'Delivered',
          address: { street: '123 Test Lane', city: 'Chennai', state: 'Tamil Nadu', zip: '600001' },
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)) // Last 7 days
        });
        await order.save();
      }

      // Pending orders
      for (let i = 0; i < 2; i++) {
        const item = menuItems[Math.floor(Math.random() * menuItems.length)];
        const qty = Math.floor(Math.random() * 2) + 1;
        
        const order = new Order({
          userId: customer._id,
          restaurantId: restaurant._id,
          items: [{ menuId: item._id, quantity: qty, price: item.price }],
          totalPrice: item.price * qty,
          status: i === 0 ? 'Placed' : 'Preparing',
          address: { street: '456 Busy St', city: 'Chennai', state: 'Tamil Nadu', zip: '600002' }
        });
        await order.save();
      }
    }

    console.log('🎉 Seeded dummy orders for all sellers!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seedDummyData();
