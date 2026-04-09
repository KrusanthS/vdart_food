/**
 * Seed script: Creates a seller admin account and links it to a restaurant.
 * 
 * Seller Credentials:
 *   Email:    seller@vdartfood.com
 *   Password: Seller@123
 * 
 * Run: node seedSeller.js
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Menu = require('./models/Menu');

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vdartFood';

async function seedSeller() {
  try {
    await mongoose.connect(DB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Create or get a restaurant for the seller
    let restaurant = await Restaurant.findOne({ name: 'VDart Kitchen' });
    if (!restaurant) {
      restaurant = new Restaurant({
        name: 'VDart Kitchen',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
        location: 'Chennai, Tamil Nadu',
        rating: 4.5,
        cuisine: ['South Indian', 'North Indian', 'Chinese', 'Biryani']
      });
      await restaurant.save();
      console.log('🍽️  Restaurant "VDart Kitchen" created');
    } else {
      console.log('🍽️  Restaurant "VDart Kitchen" already exists');
    }

    // 2. Create seller user account
    const sellerEmail = 'seller@vdartfood.com';
    const sellerPassword = 'Seller@123';
    const hashedPassword = await bcrypt.hash(sellerPassword, 10);

    let seller = await User.findOne({ email: sellerEmail });
    if (seller) {
      // Update existing user to be a seller
      seller.role = 'seller';
      seller.password = hashedPassword;
      seller.restaurantId = restaurant._id;
      seller.isApproved = true;
      seller.phone = '+91 9876543210';
      await seller.save();
      console.log('👤 Seller account updated');
    } else {
      seller = new User({
        name: 'VDart Seller',
        email: sellerEmail,
        password: hashedPassword,
        role: 'seller',
        restaurantId: restaurant._id,
        isApproved: true,
        phone: '+91 9876543210'
      });
      await seller.save();
      console.log('👤 Seller account created');
    }

    // 3. Seed some menu items for the restaurant
    const existingMenuCount = await Menu.countDocuments({ restaurantId: restaurant._id });
    if (existingMenuCount === 0) {
      const menuItems = [
        {
          restaurantId: restaurant._id,
          name: 'Chicken Biryani',
          price: 249,
          image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400',
          description: 'Aromatic basmati rice layered with tender chicken and exotic spices',
          category: 'Biryani'
        },
        {
          restaurantId: restaurant._id,
          name: 'Masala Dosa',
          price: 89,
          image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=400',
          description: 'Crispy golden dosa filled with spiced potato masala',
          category: 'South Indian'
        },
        {
          restaurantId: restaurant._id,
          name: 'Paneer Butter Masala',
          price: 199,
          image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400',
          description: 'Soft paneer cubes in a rich, creamy tomato-based gravy',
          category: 'North Indian'
        },
        {
          restaurantId: restaurant._id,
          name: 'Veg Fried Rice',
          price: 149,
          image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400',
          description: 'Wok-tossed rice with fresh vegetables and soy sauce',
          category: 'Chinese'
        },
        {
          restaurantId: restaurant._id,
          name: 'Tandoori Chicken',
          price: 299,
          image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=400',
          description: 'Marinated chicken roasted in traditional clay oven',
          category: 'Starters'
        },
        {
          restaurantId: restaurant._id,
          name: 'Idli Sambar',
          price: 69,
          image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400',
          description: 'Steamed rice cakes with lentil sambar and chutneys',
          category: 'South Indian'
        },
        {
          restaurantId: restaurant._id,
          name: 'Gulab Jamun',
          price: 79,
          image: 'https://images.unsplash.com/photo-1666190064056-269ac5ee8826?w=400',
          description: 'Soft milk solids dumplings soaked in rose-cardamom syrup',
          category: 'Desserts'
        },
        {
          restaurantId: restaurant._id,
          name: 'Cold Coffee',
          price: 99,
          image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400',
          description: 'Chilled blended coffee with ice cream and chocolate',
          category: 'Beverages'
        }
      ];
      await Menu.insertMany(menuItems);
      console.log('📋 8 menu items added');
    } else {
      console.log(`📋 Menu already has ${existingMenuCount} items`);
    }

    console.log('\n═══════════════════════════════════════');
    console.log('  🎉 SELLER ACCOUNT READY!');
    console.log('═══════════════════════════════════════');
    console.log(`  📧 Email:    ${sellerEmail}`);
    console.log(`  🔑 Password: ${sellerPassword}`);
    console.log(`  🍽️  Restaurant: ${restaurant.name}`);
    console.log('═══════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

seedSeller();
