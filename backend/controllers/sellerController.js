const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Menu = require('../models/Menu');
const Order = require('../models/Order');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'vdartFood_seller_secret_key_2026';

// Seller Login (email + password)
exports.sellerLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email, role: 'seller' });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Seller account not found' });
    }

    if (!user.password) {
      return res.status(401).json({ success: false, message: 'Password not set. Contact admin.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    // Generate JWT
    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    // Populate restaurant info
    const populatedUser = await User.findById(user._id).populate('restaurantId');

    res.json({
      success: true,
      token,
      user: populatedUser
    });
  } catch (error) {
    console.error('Seller login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Seller Register
exports.sellerRegister = async (req, res) => {
  try {
    const { 
      name, email, password, phone, 
      restaurantName, restaurantImage, restaurantLocation, restaurantCuisine,
      description, openingHours 
    } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const restaurant = new Restaurant({
      name: restaurantName,
      image: restaurantImage,
      location: restaurantLocation,
      description: description || 'Authentic local cuisine with fresh ingredients.',
      phone: phone, // Assuming shop phone is same as owner phone by default
      openingHours: openingHours || '10:00 AM - 11:00 PM',
      cuisine: restaurantCuisine ? restaurantCuisine.split(',').map(c => c.trim()) : [],
    });
    await restaurant.save();

    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'seller',
      isApproved: false,
      restaurantId: restaurant._id
    });
    await user.save();

    const token = jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    const populatedUser = await User.findById(user._id).populate('restaurantId');

    res.status(201).json({
      success: true,
      token,
      user: populatedUser,
      message: 'Registration requested successfully'
    });
  } catch (error) {
    console.error('Seller register error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Get Seller Profile
exports.getSellerProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('restaurantId');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get seller's restaurant
exports.getSellerRestaurant = async (req, res) => {
  try {
    if (!req.user.restaurantId) {
      return res.status(404).json({ message: 'No restaurant linked to this seller' });
    }
    const restaurant = await Restaurant.findById(req.user.restaurantId);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    res.json(restaurant);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update seller's restaurant
exports.updateSellerRestaurant = async (req, res) => {
  try {
    if (!req.user.restaurantId) {
      return res.status(404).json({ message: 'No restaurant linked' });
    }
    const restaurant = await Restaurant.findByIdAndUpdate(
      req.user.restaurantId,
      req.body,
      { new: true }
    );
    res.json(restaurant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get seller's menu items
exports.getSellerMenu = async (req, res) => {
  try {
    if (!req.user.restaurantId) {
      return res.json([]);
    }
    const items = await Menu.find({ restaurantId: req.user.restaurantId });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add menu item to seller's restaurant
exports.addSellerMenuItem = async (req, res) => {
  try {
    if (!req.user.isApproved) {
      return res.status(403).json({ message: 'After admin approval only you have the permission to add the products' });
    }
    if (!req.user.restaurantId) {
      return res.status(400).json({ message: 'No restaurant linked' });
    }
    const item = new Menu({
      ...req.body,
      restaurantId: req.user.restaurantId
    });
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update seller's menu item
exports.updateSellerMenuItem = async (req, res) => {
  try {
    if (!req.user.isApproved) {
      return res.status(403).json({ message: 'After admin approval only you have the permission to update products' });
    }
    const item = await Menu.findOne({ _id: req.params.id, restaurantId: req.user.restaurantId });
    if (!item) return res.status(404).json({ message: 'Menu item not found or not yours' });

    const updated = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete seller's menu item
exports.deleteSellerMenuItem = async (req, res) => {
  try {
    if (!req.user.isApproved) {
      return res.status(403).json({ message: 'After admin approval only you have the permission to delete products' });
    }
    const item = await Menu.findOne({ _id: req.params.id, restaurantId: req.user.restaurantId });
    if (!item) return res.status(404).json({ message: 'Menu item not found or not yours' });

    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get seller's orders
exports.getSellerOrders = async (req, res) => {
  try {
    if (!req.user.restaurantId) {
      return res.json([]);
    }
    const orders = await Order.find({ restaurantId: req.user.restaurantId })
      .populate('userId', 'name email phone')
      .populate('items.menuId', 'name image price')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update order status (seller can advance their own restaurant's orders)
exports.updateSellerOrderStatus = async (req, res) => {
  try {
    const order = await Order.findOne({ 
      _id: req.params.id, 
      restaurantId: req.user.restaurantId 
    });
    if (!order) return res.status(404).json({ message: 'Order not found or not yours' });

    order.status = req.body.status;
    await order.save();

    const populated = await Order.findById(order._id)
      .populate('userId', 'name email phone')
      .populate('items.menuId', 'name image price');

    res.json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get seller dashboard stats
exports.getSellerStats = async (req, res) => {
  try {
    if (!req.user.restaurantId) {
      return res.json({ 
        totalOrders: 0, totalRevenue: 0, menuItems: 0, 
        pendingOrders: 0, todayOrders: 0, todayRevenue: 0,
        statusBreakdown: {}, dailyRevenue: [] 
      });
    }

    const restaurantId = req.user.restaurantId;
    
    // Get all orders for this restaurant
    const allOrders = await Order.find({ restaurantId });
    
    // Today's date range
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const todayOrders = allOrders.filter(o => 
      new Date(o.createdAt) >= todayStart && new Date(o.createdAt) <= todayEnd
    );

    // Status breakdown
    const statusBreakdown = {};
    allOrders.forEach(o => {
      statusBreakdown[o.status] = (statusBreakdown[o.status] || 0) + 1;
    });

    // Revenue (only delivered orders)
    const deliveredOrders = allOrders.filter(o => o.status === 'Delivered');
    const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    const todayDelivered = todayOrders.filter(o => o.status === 'Delivered');
    const todayRevenue = todayDelivered.reduce((sum, o) => sum + o.totalPrice, 0);

    // Pending orders count
    const pendingOrders = allOrders.filter(o => 
      o.status === 'Placed' || o.status === 'Preparing'
    ).length;

    // Menu items count
    const menuItems = await Menu.countDocuments({ restaurantId });

    // Daily revenue for last 7 days
    const dailyRevenue = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayOrders = deliveredOrders.filter(o => 
        new Date(o.createdAt) >= date && new Date(o.createdAt) < nextDate
      );
      dailyRevenue.push({
        date: date.toISOString().split('T')[0],
        revenue: dayOrders.reduce((sum, o) => sum + o.totalPrice, 0),
        orders: dayOrders.length
      });
    }

    res.json({
      totalOrders: allOrders.length,
      totalRevenue,
      menuItems,
      pendingOrders,
      todayOrders: todayOrders.length,
      todayRevenue,
      statusBreakdown,
      dailyRevenue
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
