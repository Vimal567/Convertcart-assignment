# Dish Search

Backend service to search for restaurants by dish name with a mandatory price range filter.

## What it includes

- Express server with a single API: `/search/dishes?name=&minPrice=&maxPrice=`
- Mongoose models: Restaurant, MenuItem, Order
- Seed script to populate sample data
- Postman collection (JSON) for testing

## Requirements

- Node 18+ (or compatible)
- MongoDB (local or Atlas)
- npm

## Setup (local)

1. Clone repo: git clone https://github.com/Vimal567/Convertcart-assignment.git
2. Copy `.env.example` to `.env` and fill `MONGO_URI` (e.g. `mongodb://localhost:27017/dishsearch` or an Atlas URI)
3. Install dependencies:
   ```bash
   npm install
   ```
4. Seed sample data:
   ```bash
   node seed/seed.js
   ```
   This will connect to `MONGO_URI` and insert sample restaurants, menu items, and orders.
5. Start the server:
   ```bash
   npm start
   ```
   Server runs on port defined in `.env.example` (default 3000).

## API

### Search dishes

```
GET /search/dishes?name=<dishName>&minPrice=<min>&maxPrice=<max>
```

- `name` - dish name (partial case insensitive)
- `minPrice` - required
- `maxPrice` - required

Example:

```
/search/dishes?name=biryani&minPrice=150&maxPrice=300
```

Response shape:

```json
{
  "restaurants": [
    {
      "restaurantId": "64...",
      "restaurantName": "Hyderabadi Spice House",
      "city": "Hyderabad",
      "dishName": "Chicken Biryani",
      "dishPrice": 220,
      "orderCount": 96
    }
  ]
}
```

## Notes & Design

- **Data model**:
  - `Restaurant` collection: basic details
  - `MenuItem` collection: each item references a restaurant and has name & price
  - `Order` collection: each order references a restaurant and menu item, for simplicity one order = one item
- **Search logic**:
  - Find menu items that match the dish name and fall inside the price range.
  - Aggregate orders to compute the count per (restaurant, menuItem).
  - Sort by order count descending and return top 10.

---

Happy Testing!
