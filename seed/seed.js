const path = require('path');
require('dotenv').config({ path: path.join(__dirname, "..", ".env.example") });
const mongoose = require('mongoose');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dishsearch';

async function seed() {
  await mongoose.connect(MONGO_URI);

  // Clear existing data
  await Order.deleteMany({});
  await MenuItem.deleteMany({});
  await Restaurant.deleteMany({});

  const restaurants = [
    { name: 'Hyderabadi Spice House', city: 'Hyderabad', address: 'Charminar Rd' },
    { name: 'Biryani Hub', city: 'Mumbai', address: 'Marine Drive' },
    { name: 'Royal Biryani', city: 'Delhi', address: 'Connaught Place' },
    { name: 'Cozy Dine', city: 'Bengaluru', address: 'MG Road' },
    { name: 'South Flavors', city: 'Chennai', address: 'Anna Salai' },
    { name: 'Kolkata Kitchen', city: 'Kolkata', address: 'Park Street' }
  ];

  const savedRestaurants = await Restaurant.insertMany(restaurants);

  const menuItems = [
    { restaurant: savedRestaurants[0]._id, name: 'Chicken Biryani', price: 220 },
    { restaurant: savedRestaurants[0]._id, name: 'Mutton Biryani', price: 280 },
    { restaurant: savedRestaurants[1]._id, name: 'Egg Biryani', price: 160 },
    { restaurant: savedRestaurants[1]._id, name: 'Chicken Biryani', price: 190 },
    { restaurant: savedRestaurants[2]._id, name: 'Chicken Biryani', price: 250 },
    { restaurant: savedRestaurants[3]._id, name: 'Veg Thali', price: 120 },
    { restaurant: savedRestaurants[3]._id, name: 'Paneer Biryani', price: 320 },
    { restaurant: savedRestaurants[4]._id, name: 'Chicken Biryani', price: 200 },
    { restaurant: savedRestaurants[5]._id, name: 'Mutton Biryani', price: 260 }
  ];

  const savedMenu = await MenuItem.insertMany(menuItems);

  // Create orders - simulate different counts
  const orders = [];

  function addOrders(menuIndex, count) {
    for (let i = 0; i < count; i++) {
      orders.push({
        restaurant: savedMenu[menuIndex].restaurant,
        menuItem: savedMenu[menuIndex]._id
      });
    }
  }

  // Hyderabadi Chicken Biryani - 96 orders
  addOrders(0, 96);
  // Hyderabadi Mutton Biryani - 10 orders
  addOrders(1, 10);
  // Biryani Hub Egg Biryani - 40 orders
  addOrders(2, 40);
  // Biryani Hub Chicken Biryani - 65 orders
  addOrders(3, 65);
  // Royal Chicken Biryani - 50 orders
  addOrders(4, 50);
  // Cozy Paneer Biryani - 5 orders (price 320, possibly out of range)
  addOrders(6, 5);
  // South Flavors Chicken Biryani - 30 orders
  addOrders(7, 30);
  // Kolkata Mutton Biryani - 20 orders
  addOrders(8, 20);

  await Order.insertMany(orders);

  console.log('Seed completed');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
