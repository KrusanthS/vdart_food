const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');
const Menu = require('./models/Menu');

dotenv.config();

const DB_URI = process.env.MONGODB_URI;

async function check() {
  try {
    await mongoose.connect(DB_URI);
    const prodCount = await Product.countDocuments();
    const menuCount = await Menu.countDocuments();
    console.log(`Products in collection 'Product': ${prodCount}`);
    console.log(`Products in collection 'Menu': ${menuCount}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

check();
