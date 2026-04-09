const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Restaurant = require('./models/Restaurant');
const Menu = require('./models/Menu');
const Order = require('./models/Order');

const DB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vdartFood';

const restaurantData = [
  {
    name: "Royal Spice Tavern",
    image: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800",
    location: "Park Avenue, South Chennai",
    cuisine: ["North Indian", "Tandoori", "Biryani"],
    description: "Experience the royal taste of authentic Mughlai and North Indian delicacies.",
    phone: "+91 99887 76655",
    openingHours: "12:00 PM - 11:30 PM",
    rating: 4.8
  },
  {
    name: "Coastal Cravings",
    image: "https://images.unsplash.com/photo-1551731359-2b34fc5d0d2a?w=800",
    location: "ECR Road, Thiruvanmiyur",
    cuisine: ["Seafood", "South Indian", "Coastal"],
    description: "Fresh catch of the day prepared with traditional coastal recipes.",
    phone: "+91 98877 66554",
    openingHours: "11:00 AM - 10:30 PM",
    rating: 4.6
  },
  {
    name: "Dragon Wok",
    image: "https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800",
    location: "Velachery Main Road",
    cuisine: ["Chinese", "Thai", "Asian Fusion"],
    description: "East Asian flavors brought to life with fiery woks and fresh veggies.",
    phone: "+91 97766 55443",
    openingHours: "12:30 PM - 11:00 PM",
    rating: 4.4
  },
  {
    name: "The Italian Job",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800",
    location: "Nungambakkam High Road",
    cuisine: ["Italian", "Pizza", "Pasta"],
    description: "Handcrafted pizzas and artisanal pastas in a cozy Mediterranean setting.",
    phone: "+91 96655 44332",
    openingHours: "11:00 AM - 11:00 PM",
    rating: 4.7
  },
  {
    name: "Green Leaf Bistro",
    image: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=800",
    location: "Anna Nagar East",
    cuisine: ["Vegetarian", "Healthy", "Salads"],
    description: "Nourish your soul with our organic, plant-based menu selections.",
    phone: "+91 95544 33221",
    openingHours: "08:00 AM - 09:00 PM",
    rating: 4.5
  }
];

const menuData = [
  { name: "Butter Chicken", price: 349, category: "Main Course", description: "Rich, creamy tomato gravy with succulent chicken pieces." },
  { name: "Prawn Ghee Roast", price: 429, category: "Starters", description: "Spicy and tangy prawns roasted in pure ghee." },
  { name: "Kung Pao Chicken", price: 299, category: "Chinese", description: "Diced chicken with peanuts, vegetables, and chili peppers." },
  { name: "Margherita Pizza", price: 399, category: "Pizza", description: "Classic tomato sauce, fresh mozzarella, and aromatic basil." },
  { name: "Quinoa Power Bowl", price: 249, category: "Healthy", description: "Nutrient-packed quinoa with roasted chickpeas and veggies." },
  { name: "Tandoori Roti", price: 40, category: "Breads", description: "Whole wheat bread baked in a clay oven." },
  { name: "Garlic Naan", price: 60, category: "Breads", description: "Soft leavened bread flavored with minced garlic." },
  { name: "Paneer Tikka", price: 219, category: "Starters", description: "Grilled cottage cheese marinated in yogurt and spices." },
  { name: "Chicken Fried Rice", price: 189, category: "Chinese", description: "Tossed rice with chicken shreds and spring onions." },
  { name: "Chocolate Brownie", price: 149, category: "Desserts", description: "Fudgy chocolate brownie served warm with walnuts." }
];

async function seedEverything() {
  try {
    await mongoose.connect(DB_URI);
    console.log('✅ Connected to MongoDB for Full Seeding');

    // 1. Clear everything
    await Restaurant.deleteMany({});
    await Menu.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared Restaurants, Menus, and Orders');

    // Get a sample customer
    let customer = await User.findOne({ role: 'user' });
    if (!customer) {
      customer = new User({ name: 'Testing Customer', email: 'user@vdartfood.com', role: 'user' });
      await customer.save();
    }

    // Get a sample seller
    let seller = await User.findOne({ role: 'seller' });
    if (!seller) {
      const hp = await bcrypt.hash('Seller@123', 10);
      seller = new User({ name: 'Premium Seller', email: 'seller@vdartfood.com', password: hp, role: 'seller', isApproved: true });
      await seller.save();
    }

    // 2. Create Restaurants
    for (const r of restaurantData) {
      const restaurant = new Restaurant({ ...r });
      await restaurant.save();
      console.log(`🏠 Created: ${restaurant.name}`);

      // 3. Create 5-8 Menu Items for each restaurant
      const restaurantMenu = [];
      const shuffledMenu = [...menuData].sort(() => 0.5 - Math.random());
      const itemCount = Math.floor(Math.random() * 4) + 5; // 5 to 8 items

      for (let i = 0; i < itemCount; i++) {
        const item = new Menu({
          ...shuffledMenu[i],
          restaurantId: restaurant._id,
          image: `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80&sig=${Math.random()}`
        });
        await item.save();
        restaurantMenu.push(item);
      }
      console.log(`📋 Seeded ${restaurantMenu.length} menu items for ${restaurant.name}`);

      // 4. Create 10-15 Orders for each restaurant (Mix of Delivered, Pending, Cancelled)
      const orderCount = Math.floor(Math.random() * 6) + 10; // 10 to 15 orders
      for (let j = 0; j < orderCount; j++) {
          const item = restaurantMenu[Math.floor(Math.random() * restaurantMenu.length)];
          const qty = Math.floor(Math.random() * 3) + 1;
          const status = ['Delivered', 'Delivered', 'Delivered', 'Placed', 'Preparing', 'Out for Delivery', 'Cancelled'][Math.floor(Math.random() * 7)];
          
          const order = new Order({
            userId: customer._id,
            restaurantId: restaurant._id,
            items: [{ menuId: item._id, quantity: qty, price: item.price }],
            totalPrice: item.price * qty,
            status: status,
            address: { 
                street: `${Math.floor(Math.random() * 100) + 1} Skyline Blvd`, 
                city: 'Chennai', 
                state: 'Tamil Nadu', 
                zip: '600001' 
            },
            createdAt: new Date(Date.now() - Math.floor(Math.random() * 15 * 24 * 60 * 60 * 1000)) // Last 15 days
          });
          await order.save();
      }
      console.log(`📦 Seeded ${orderCount} orders for ${restaurant.name}`);
    }

    console.log('🎉 Full Database Seeding Complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedEverything();
