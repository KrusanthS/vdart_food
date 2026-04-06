const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Restaurant = require('./models/Restaurant');
const Menu = require('./models/Menu');
const User = require('./models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/zomato-clone';

const restaurants = [
  {
    name: "Spice Garden",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    location: "MG Road, Bangalore",
    rating: 4.5,
    cuisine: ["Indian", "North Indian", "Biryani"]
  },
  {
    name: "The Burger Lab",
    image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=800",
    location: "Koramangala, Bangalore",
    rating: 4.2,
    cuisine: ["American", "Burgers", "Fast Food"]
  },
  {
    name: "Dragon Palace",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800",
    location: "Indiranagar, Bangalore",
    rating: 4.3,
    cuisine: ["Chinese", "Asian", "Thai"]
  },
  {
    name: "Pizza Paradise",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800",
    location: "HSR Layout, Bangalore",
    rating: 4.1,
    cuisine: ["Italian", "Pizza", "Pasta"]
  },
  {
    name: "Dosa Delight",
    image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=800",
    location: "JP Nagar, Bangalore",
    rating: 4.6,
    cuisine: ["South Indian", "Dosa", "Idli"]
  },
  {
    name: "Roll N Roll",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800",
    location: "Whitefield, Bangalore",
    rating: 3.9,
    cuisine: ["North Indian", "Street Food", "Rolls"]
  }
];

const menuItemsPerRestaurant = (restaurantId, restaurantName) => [
  {
    restaurantId,
    name: "Signature Special",
    price: 299,
    image: "https://images.unsplash.com/photo-1574484284002-952d92456975?w=400",
    description: `${restaurantName}'s bestselling dish — a must try!`,
    category: "Bestseller"
  },
  {
    restaurantId,
    name: "Chef's Delight",
    price: 349,
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
    description: "Freshly prepared by our head chef.",
    category: "Main Course"
  },
  {
    restaurantId,
    name: "Classic Starter",
    price: 199,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    description: "A delicious way to kick off your meal.",
    category: "Starter"
  },
  {
    restaurantId,
    name: "Sweet Ending",
    price: 149,
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400",
    description: "End your meal on an indulgent note.",
    category: "Dessert"
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Restaurant.deleteMany({});
    await Menu.deleteMany({});
    console.log('🗑️  Cleared existing restaurant and menu data');

    // Seed restaurants
    const createdRestaurants = await Restaurant.insertMany(restaurants);
    console.log(`🍽️  Seeded ${createdRestaurants.length} restaurants`);

    // Seed menus 
    const menuItems = createdRestaurants.flatMap(r => menuItemsPerRestaurant(r._id, r.name));
    await Menu.insertMany(menuItems);
    console.log(`📋 Seeded ${menuItems.length} menu items`);

    // Create admin user (update email to match your Google account)
    await User.findOneAndUpdate(
      { email: 'admin@zomato.com' },
      { name: 'Admin User', email: 'admin@zomato.com', role: 'admin', photo: '' },
      { upsert: true, new: true }
    );
    console.log('👤 Admin user seeded (email: admin@zomato.com)');

    console.log('\n🎉 Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
