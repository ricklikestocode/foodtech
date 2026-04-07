const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const storePath = path.join(dataDir, 'foodtech.store.json');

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

const seedFoodListing = {
  name: 'Chef Surprise Box',
  description: 'Unsold fresh food in a discounted surprise box',
  price: 6.99,
  quantity: 6,
  is_live: 1,
  listing_type: 'restaurant'
};

const readStore = () => {
  try {
    if (fs.existsSync(storePath)) {
      return JSON.parse(fs.readFileSync(storePath, 'utf8'));
    }
  } catch (error) {
    console.error('Failed to read foodtech store:', error);
  }

  return {
    restaurants: [],
    food_listings: []
  };
};

const writeStore = (store) => {
  fs.writeFileSync(storePath, JSON.stringify(store, null, 2));
};

const cloneRow = (row) => ({ ...row });

const currentTimestamp = () => new Date().toISOString();

const nextId = (rows) => rows.reduce((maxId, row) => Math.max(maxId, Number(row.id) || 0), 0) + 1;

const ensureSeedData = (store) => {
  if (store.restaurants.length > 0) {
    return store;
  }

  seedRestaurants.forEach((restaurant) => {
    const restaurantId = nextId(store.restaurants);
    const createdAt = currentTimestamp();

    store.restaurants.push({
      id: restaurantId,
      ...restaurant,
      created_at: createdAt
    });

    store.food_listings.push({
      id: nextId(store.food_listings),
      restaurant_id: restaurantId,
      ...seedFoodListing,
      created_at: createdAt
    });
  });

  return store;
};

let store = ensureSeedData(readStore());
writeStore(store);

const getRestaurants = () => store.restaurants.map(cloneRow).sort((left, right) => left.id - right.id);

const getFoodListingsByRestaurant = (restaurantId) => store.food_listings
  .filter((food) => Number(food.restaurant_id) === Number(restaurantId))
  .map(cloneRow)
  .sort((left, right) => right.id - left.id);

const getFoodListingById = (foodId) => store.food_listings.find((food) => Number(food.id) === Number(foodId));

const insertRestaurant = (params) => {
  const restaurant = {
    id: nextId(store.restaurants),
    name: params.name,
    category: params.category,
    description: params.description || '',
    latitude: params.latitude ?? null,
    longitude: params.longitude ?? null,
    image: params.image || '',
    created_at: currentTimestamp()
  };

  store.restaurants.push(restaurant);
  writeStore(store);
  return { lastInsertRowid: restaurant.id, changes: 1 };
};

const insertFoodListing = (params) => {
  const foodListing = {
    id: nextId(store.food_listings),
    restaurant_id: Number(params.restaurant_id),
    name: params.name,
    description: params.description || '',
    price: Number(params.price),
    quantity: Number(params.quantity),
    is_live: Number(params.is_live ?? 1),
    listing_type: params.listing_type || 'restaurant',
    created_at: currentTimestamp()
  };

  store.food_listings.push(foodListing);
  writeStore(store);
  return { lastInsertRowid: foodListing.id, changes: 1 };
};

const buildStatement = (query) => {
  const normalizedQuery = query.replace(/\s+/g, ' ').trim().toLowerCase();

  return {
    all(...args) {
      if (normalizedQuery === 'select * from restaurants order by id asc') {
        return getRestaurants();
      }

      if (normalizedQuery === 'select * from food_listings where restaurant_id = ? order by id desc') {
        return getFoodListingsByRestaurant(args[0]);
      }

      if (normalizedQuery.startsWith('select f.id, f.name, f.description, f.price, f.quantity, f.is_live, f.created_at')) {
        return store.food_listings
          .filter((food) => Number(food.is_live) === 1 && Number(food.quantity) > 0)
          .map((food) => {
            const restaurant = store.restaurants.find((entry) => Number(entry.id) === Number(food.restaurant_id));
            if (!restaurant) {
              return null;
            }

            return {
              id: food.id,
              name: food.name,
              description: food.description,
              price: food.price,
              quantity: food.quantity,
              is_live: food.is_live,
              listing_type: food.listing_type || 'restaurant',
              created_at: food.created_at,
              restaurant_id: restaurant.id,
              restaurant_name: restaurant.name,
              category: restaurant.category,
              latitude: restaurant.latitude,
              longitude: restaurant.longitude
            };
          })
          .filter(Boolean)
          .sort((left, right) => new Date(right.created_at) - new Date(left.created_at));
      }

      return [];
    },
    get(...args) {
      if (normalizedQuery === 'select count(*) as count from restaurants') {
        return { count: store.restaurants.length };
      }

      if (normalizedQuery === 'select * from restaurants where id = ?') {
        const restaurant = store.restaurants.find((entry) => Number(entry.id) === Number(args[0]));
        return restaurant ? cloneRow(restaurant) : undefined;
      }

      if (normalizedQuery === 'select id from restaurants where id = ?') {
        const restaurant = store.restaurants.find((entry) => Number(entry.id) === Number(args[0]));
        return restaurant ? { id: restaurant.id } : undefined;
      }

      if (normalizedQuery === 'select * from food_listings where id = ?') {
        const foodListing = getFoodListingById(args[0]);
        return foodListing ? cloneRow(foodListing) : undefined;
      }

      return undefined;
    },
    run(...args) {
      if (normalizedQuery.startsWith('insert into restaurants')) {
        if (args.length === 1 && args[0] && typeof args[0] === 'object') {
          return insertRestaurant(args[0]);
        }
      }

      if (normalizedQuery.startsWith('insert into food_listings')) {
        if (args.length === 1 && args[0] && typeof args[0] === 'object') {
          return insertFoodListing(args[0]);
        }

        if (args.length >= 7) {
          return insertFoodListing({
            restaurant_id: args[0],
            name: args[1],
            description: args[2],
            price: args[3],
            quantity: args[4],
            is_live: args[5],
            listing_type: args[6]
          });
        }

        if (args.length >= 6) {
          return insertFoodListing({
            restaurant_id: args[0],
            name: args[1],
            description: args[2],
            price: args[3],
            quantity: args[4],
            is_live: args[5]
          });
        }
      }

      return { lastInsertRowid: undefined, changes: 0 };
    }
  };
};

const db = {
  pragma: () => {},
  exec: () => {},
  prepare: (query) => buildStatement(query),
  transaction: (callback) => (...args) => callback(...args)
};

module.exports = db;
