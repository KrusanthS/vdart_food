const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Restaurant = require('./models/Restaurant');
const Menu = require('./models/Menu');
const Product = require('./models/Product');
const User = require('./models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vdartFood';

const restaurants = [
  {
    name: "Gourmet Garden",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    location: "Main Street, City Center",
    rating: 4.5,
    cuisine: ["Indian", "Main Course", "Traditional"]
  },
  {
    name: "Pizza Palace",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    location: "Dough Street, West Side",
    rating: 4.8,
    cuisine: ["Italian", "Pizza", "Pasta"]
  },
  {
    name: "Burger Hub",
    image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800",
    location: "Grill Ave, Downtown",
    rating: 4.7,
    cuisine: ["Burgers", "Fast Food", "American"]
  },
  {
    name: "Sushi Zen",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=800",
    location: "Market Square",
    rating: 4.9,
    cuisine: ["Chinese", "Sushi", "Asian"]
  },
  {
    name: "Sweet Cravings",
    image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=800",
    location: "Dessert Lane",
    rating: 4.6,
    cuisine: ["Desserts", "Cakes", "Bakery"]
  },
  {
    name: "Beverage World",
    image: "https://images.unsplash.com/photo-1544145945-f904253db0ad?w=800",
    location: "Sip Street",
    rating: 4.3,
    cuisine: ["Beverages", "Drinks", "Juices"]
  }
];

const products = [
  {
    name: "Classic Cheeseburger",
    description: "Juicy beef patty with cheddar cheese, lettuce, and tomato.",
    price: 15.99,
    category: "Food",
    stock: 50,
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400"
  },
  {
    name: "Pepperoni Pizza",
    description: "Classic pizza topped with spicy pepperoni and melted mozzarella.",
    price: 12.99,
    category: "Food",
    stock: 30,
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400"
  },
  {
    name: "Vitamin C Supplements",
    description: "Immune system support with 1000mg of Vitamin C.",
    price: 9.99,
    category: "Medical",
    stock: 100,
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400"
  },
  {
    name: "Red Roses Bouquet",
    description: "Freshly picked red roses, perfect for special occasions.",
    price: 24.99,
    category: "Flowers",
    stock: 15,
    image: "https://images.unsplash.com/photo-1548094891-c4ba474efd16?w=400"
  }
];

const menuItemsPerRestaurant = (restaurantId, restaurantName, categories) => [
  {
    restaurantId,
    name: categories[0] + " Premium Package",
    price: 499,
    image: "https://images.unsplash.com/photo-1543353071-873f17a7a088?w=400",
    description: `A specialized ${categories[0]} selection from ${restaurantName}.`,
    category: "Premium"
  },
  {
    restaurantId,
    name: categories[0] + " Essential Kit",
    price: 299,
    image: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400",
    description: `Standard ${categories[0]} essentials for everyday use.`,
    category: "Essentials"
  },
  {
    restaurantId,
    name: "Specialized Service",
    price: 199,
    image: "https://images.unsplash.com/photo-1555529669-e69e73d92621?w=400",
    description: `Expert ${categories[0]} support and delivery.`,
    category: "Service"
  },
  {
    restaurantId,
    name: "Eco-Friendly Option",
    price: 349,
    image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400",
    description: `Environmentally conscious ${categories[0]} choice.`,
    category: "Sustainable"
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB: vdartFood');

    // Clear existing data
    await Restaurant.deleteMany({});
    await Menu.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing restaurant, menu, and product data');

    // Seed restaurants
    const createdRestaurants = await Restaurant.insertMany(restaurants);
    console.log(`🍽️  Seeded ${createdRestaurants.length} restaurants`);

    // Seed menus 
    const menuItems = createdRestaurants.flatMap(r => menuItemsPerRestaurant(r._id, r.name, r.cuisine));
    await Menu.insertMany(menuItems);
    console.log(`📋 Seeded ${menuItems.length} menu items`);

    // Seed products
    await Product.insertMany(products);
    console.log(`📦 Seeded ${products.length} products`);

    // Create admin user
    await User.findOneAndUpdate(
      { email: 'vdartadmin@gmail.com' },
      { name: 'Admin User', email: 'vdartadmin@gmail.com', role: 'admin', photo: '' },
      { upsert: true, new: true }
    );
    console.log('👤 Admin user seeded (email: vdartadmin@gmail.com)');

    console.log('\n🎉 vdartFood Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
