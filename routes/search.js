const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');

router.get('/dishes', async (req, res) => {
  try {
    const { name, minPrice, maxPrice } = req.query;

    if (!name) {
      return res.status(400).json({ error: 'name query param is required' });
    }

    if (!minPrice || !maxPrice) {
      return res.status(400).json({ error: 'minPrice and maxPrice are required' });
    }

    const min = Number(minPrice);
    const max = Number(maxPrice);
    if (isNaN(min) || isNaN(max)) {
      return res.status(400).json({ error: 'minPrice and maxPrice must be numbers' })
    }

    //find menu items matching name + price range
    const menuItems = await MenuItem.find({
      name: { $regex: name, $options: 'i' },
      price: { $gte: min, $lte: max }
    }).lean();

    if (!menuItems.length) return res.json({ restaurants: [] });

    const menuItemIds = menuItems.map(m => m._id);

    //aggregate orders grouped by restaurant and menuItem
    const agg = await Order.aggregate([
      { $match: { menuItem: { $in: menuItemIds } } },
      {
        $group: {
          _id: { restaurant: '$restaurant', menuItem: '$menuItem' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { orderCount: -1 } }
    ]);

    if (!agg.length) {
      return res.json({ restaurants: [] });
    }

    // Map menuItemId to its doc for quick lookup
    const menuMap = {};
    menuItems.forEach(m => { menuMap[String(m._id)] = m; });

    // For each aggregated row, fetch restaurant data and build result
    const restaurantIds = agg.map(a => a._id.restaurant);
    const restaurants = await Restaurant.find({ _id: { $in: restaurantIds } }).lean();
    const restMap = {};
    restaurants.forEach(restaurant => { restMap[String(restaurant._id)] = restaurant; });

    // Build result entries
    const results = agg.map(a => {
      const menuId = String(a._id.menuItem);
      const restId = String(a._id.restaurant);
      const menu = menuMap[menuId];
      const rest = restMap[restId];
      if (!menu || !rest) {
        return null
      };
      return {
        restaurantId: rest._id,
        restaurantName: rest.name,
        city: rest.city,
        dishName: menu.name,
        dishPrice: menu.price,
        orderCount: a.orderCount
      };
    }).filter(Boolean);

    // Sorting by orderCount desc and limit to top 10
    results.sort((a, b) => b.orderCount - a.orderCount);
    const top10 = results.slice(0, 10);

    return res.json({ restaurants: top10 });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal server error' });
  }
});

module.exports = router;
