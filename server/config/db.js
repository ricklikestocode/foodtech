const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'foodtech.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    latitude REAL,
    longitude REAL,
    image TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS food_listings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    is_live INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (restaurant_id) REFERENCES restaurants(id)
  );
`);

const countRow = db.prepare('SELECT COUNT(*) as count FROM restaurants').get();
if (!countRow || countRow.count === 0) {
  const seedRestaurants = [
    {
      name: "Tony's Bakery",
      category: 'Bread & pastries',
      description: 'Fresh baked goods and pastries',
      latitude: 40.7128,
      longitude: -74.006,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop'
    },
    {
      name: 'Green Bites Salad',
      category: 'Meals',
      description: 'Healthy salads and vegan options',
      latitude: 40.714,
      longitude: -74.0045,
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop'
    },
    {
      name: 'Sushi Supreme',
      category: 'Meals',
      description: 'Premium sushi bar and Japanese cuisine',
      latitude: 40.7145,
      longitude: -74.0055,
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&auto=format&fit=crop'
    }
  ];

  const insertRestaurant = db.prepare(`
    INSERT INTO restaurants (name, category, description, latitude, longitude, image)
    VALUES (@name, @category, @description, @latitude, @longitude, @image)
  `);

  const seedFoods = db.prepare(`
    INSERT INTO food_listings (restaurant_id, name, description, price, quantity, is_live)
    VALUES (@restaurant_id, @name, @description, @price, @quantity, @is_live)
  `);

  const tx = db.transaction(() => {
    for (const restaurant of seedRestaurants) {
      const result = insertRestaurant.run(restaurant);
      seedFoods.run({
        restaurant_id: result.lastInsertRowid,
        name: 'Chef Surprise Box',
        description: 'Unsold fresh food in a discounted surprise box',
        price: 6.99,
        quantity: 6,
        is_live: 1
      });
    }
  });

  tx();
}

module.exports = db;
