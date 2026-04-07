const db = require('../config/db');

const mapRestaurant = (row, foods) => ({
  id: row.id,
  name: row.name,
  category: row.category,
  description: row.description,
  latitude: row.latitude,
  longitude: row.longitude,
  image: row.image,
  menu: foods.map((food) => ({
    id: food.id,
    name: food.name,
    description: food.description,
    price: food.price,
    quantity: food.quantity,
    isLive: Boolean(food.is_live),
    listingType: food.listing_type || 'restaurant',
    createdAt: food.created_at
  }))
});

exports.getRestaurants = (req, res) => {
  const restaurants = db.prepare('SELECT * FROM restaurants ORDER BY id ASC').all();
  const foodStmt = db.prepare('SELECT * FROM food_listings WHERE restaurant_id = ? ORDER BY id DESC');

  const data = restaurants.map((restaurant) => mapRestaurant(restaurant, foodStmt.all(restaurant.id)));
  res.json(data);
};

exports.getRestaurantById = (req, res) => {
  const restaurantId = Number(req.params.id);
  const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restaurantId);

  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant not found' });
  }

  const foods = db.prepare('SELECT * FROM food_listings WHERE restaurant_id = ? ORDER BY id DESC').all(restaurantId);
  return res.json(mapRestaurant(restaurant, foods));
};

exports.uploadFoodListing = (req, res) => {
  const restaurantId = Number(req.params.id);
  const restaurant = db.prepare('SELECT id FROM restaurants WHERE id = ?').get(restaurantId);
  if (!restaurant) {
    return res.status(404).json({ message: 'Restaurant not found' });
  }

  const { name, description, price, quantity, isLive, listingType } = req.body;
  if (!name || Number(price) <= 0 || Number(quantity) <= 0) {
    return res.status(400).json({
      message: 'name, price (> 0), and quantity (> 0) are required'
    });
  }

  const result = db.prepare(`
    INSERT INTO food_listings (restaurant_id, name, description, price, quantity, is_live, listing_type)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    restaurantId,
    name.trim(),
    description?.trim() || '',
    Number(price),
    Number(quantity),
    isLive === false ? 0 : 1,
    listingType || 'restaurant'
  );

  const inserted = db.prepare('SELECT * FROM food_listings WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({
    id: inserted.id,
    restaurantId: inserted.restaurant_id,
    name: inserted.name,
    description: inserted.description,
    price: inserted.price,
    quantity: inserted.quantity,
    isLive: Boolean(inserted.is_live),
    listingType: inserted.listing_type || 'restaurant',
    createdAt: inserted.created_at
  });
};

exports.getLiveFoodListings = (req, res) => {
  const rows = db.prepare(`
    SELECT
      f.id,
      f.name,
      f.description,
      f.price,
      f.quantity,
      f.is_live,
      f.listing_type,
      f.created_at,
      r.id AS restaurant_id,
      r.name AS restaurant_name,
      r.category,
      r.latitude,
      r.longitude
    FROM food_listings f
    INNER JOIN restaurants r ON r.id = f.restaurant_id
    WHERE f.is_live = 1 AND f.quantity > 0
    ORDER BY f.created_at DESC
  `).all();

  const data = rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    quantity: row.quantity,
    isLive: Boolean(row.is_live),
    listingType: row.listing_type || 'restaurant',
    restaurant: {
      id: row.restaurant_id,
      name: row.restaurant_name,
      category: row.category,
      latitude: row.latitude,
      longitude: row.longitude
    },
    createdAt: row.created_at
  }));

  res.json(data);
};
