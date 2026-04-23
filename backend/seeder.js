const mongoose = require('mongoose');
const dotenv = require('dotenv');
const users = require('./data/users');
const products = require('./data/products');
const User = require('./models/User');
const Product = require('./models/Product');
const Bid = require('./models/Bid');
const Winner = require('./models/Winner');
const Wishlist = require('./models/Wishlist');
const connectDB = require('./config/db');

dotenv.config();

connectDB();

const importData = async () => {
  try {
    await User.deleteMany();
    await Product.deleteMany();
    await Bid.deleteMany();
    await Winner.deleteMany();
    await Wishlist.deleteMany();

    const createdUsers = [];
    for (const user of users) {
      const newUser = await User.create(user);
      createdUsers.push(newUser);
    }

    const adminUser = createdUsers[0]._id;

    const sampleProducts = products.map((product) => {
      return { ...product }; // products don't strictly require a creator ID in our schema, but if they did we'd attach it here
    });

    await Product.insertMany(sampleProducts);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await User.deleteMany();
    await Product.deleteMany();
    await Bid.deleteMany();
    await Winner.deleteMany();
    await Wishlist.deleteMany();

    console.log('Data Destroyed!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
