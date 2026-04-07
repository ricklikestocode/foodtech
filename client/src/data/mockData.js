/**
 * Centralized mock restaurant data
 * Single source of truth for all restaurant information
 * Includes location data for map integration
 */

// Dish database by category
const DISH_DATABASE = {
  "Bread & pastries": [
    { name: "Croissant", price: 3.50 },
    { name: "Sourdough Bread", price: 4.00 },
    { name: "Chocolate Donut", price: 2.50 },
    { name: "Blueberry Muffin", price: 3.00 },
    { name: "Bagel with Cream Cheese", price: 4.50 },
    { name: "Cinnamon Roll", price: 3.75 }
  ],
  "Meals": [
    { name: "Grilled Chicken Breast", price: 8.99 },
    { name: "Pasta Carbonara", price: 7.99 },
    { name: "Caesar Salad", price: 5.99 },
    { name: "Margherita Pizza", price: 7.50 },
    { name: "Beef Steak", price: 12.99 },
    { name: "Salmon Fillet", price: 10.99 },
    { name: "Vegetable Stir Fry", price: 6.99 }
  ],
  "Groceries": [
    { name: "Organic Chips", price: 2.99 },
    { name: "Granola Bar", price: 1.99 },
    { name: "Mixed Nuts", price: 4.50 },
    { name: "Greek Yogurt", price: 3.50 },
    { name: "Whole Grain Bread", price: 2.50 },
    { name: "Fresh Berries Mix", price: 5.99 }
  ]
};

// Helper to get random items from array
const getRandomItems = (array, count = 3) => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

export const MOCK_RESTAURANTS = [
  {
    id: 1,
    name: "Tony's Bakery",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=400&auto=format&fit=crop",
    rating: 4.8,
    price: "$4.99",
    originalPriceNum: 10.00,
    quantityLeft: 2,
    time: "4PM–6PM",
    category: "Bread & pastries",
    diet: "Vegetarian",
    priceNum: 4.99,
    latitude: 40.7128,
    longitude: -74.0060,
    description: "Fresh baked goods and pastries",
    phone: "+1 (555) 001-0001",
    menu: getRandomItems(DISH_DATABASE["Bread & pastries"], 4)
  },
  {
    id: 2,
    name: "Green Bites Salad",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop",
    rating: 4.5,
    price: "$5.99",
    originalPriceNum: 12.00,
    quantityLeft: 5,
    time: "5PM–8PM",
    category: "Meals",
    diet: "Vegan",
    priceNum: 5.99,
    latitude: 40.7140,
    longitude: -74.0045,
    description: "Healthy salads and vegan options",
    phone: "+1 (555) 001-0002",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  },
  {
    id: 3,
    name: "Sushi Supreme",
    image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400&auto=format&fit=crop",
    rating: 4.7,
    price: "$8.99",
    originalPriceNum: 20.00,
    quantityLeft: 1,
    time: "8PM–10PM",
    category: "Meals",
    diet: "None",
    priceNum: 8.99,
    latitude: 40.7145,
    longitude: -74.0055,
    description: "Premium sushi bar and Japanese cuisine",
    phone: "+1 (555) 001-0003",
    menu: getRandomItems(DISH_DATABASE["Meals"], 5)
  },
  {
    id: 4,
    name: "Burger Junction",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop",
    rating: 4.6,
    price: "$6.50",
    originalPriceNum: 13.00,
    quantityLeft: 8,
    time: "6PM–9PM",
    category: "Meals",
    diet: "None",
    priceNum: 6.50,
    latitude: 40.7110,
    longitude: -74.0080,
    description: "Gourmet burgers and fries",
    phone: "+1 (555) 001-0004",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  },
  {
    id: 5,
    name: "Pasta Paradise",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=400&auto=format&fit=crop",
    rating: 4.9,
    price: "$7.99",
    originalPriceNum: 15.00,
    quantityLeft: 3,
    time: "7PM–9PM",
    category: "Meals",
    diet: "Vegetarian",
    priceNum: 7.99,
    latitude: 40.7135,
    longitude: -74.0040,
    description: "Authentic Italian pasta dishes",
    phone: "+1 (555) 001-0005",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  },
  {
    id: 6,
    name: "Crunchy Chips Store",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop",
    rating: 4.2,
    price: "$2.99",
    originalPriceNum: 6.00,
    quantityLeft: 12,
    time: "2PM–5PM",
    category: "Groceries",
    diet: "Vegan",
    priceNum: 2.99,
    latitude: 40.7155,
    longitude: -74.0065,
    description: "Snacks and groceries",
    phone: "+1 (555) 001-0006",
    menu: getRandomItems(DISH_DATABASE["Groceries"], 4)
  },
  {
    id: 7,
    name: "Vegan Delight",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=400&auto=format&fit=crop",
    rating: 4.9,
    price: "$6.50",
    originalPriceNum: 14.00,
    quantityLeft: 4,
    time: "1PM–3PM",
    category: "Meals",
    diet: "Vegan",
    priceNum: 6.50,
    latitude: 40.7120,
    longitude: -74.0050,
    description: "100% plant-based restaurant",
    phone: "+1 (555) 001-0007",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  },
  {
    id: 8,
    name: "Taco Fiesta",
    image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?q=80&w=400&auto=format&fit=crop",
    rating: 4.4,
    price: "$5.50",
    originalPriceNum: 11.00,
    quantityLeft: 2,
    time: "3PM–8PM",
    category: "Meals",
    diet: "Vegetarian",
    priceNum: 5.50,
    latitude: 40.7150,
    longitude: -74.0045,
    description: "Mexican street food and tacos",
    phone: "+1 (555) 001-0008",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  },
  {
    id: 9,
    name: "Dessert Dreams",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=400&auto=format&fit=crop",
    rating: 4.7,
    price: "$4.99",
    originalPriceNum: 9.00,
    quantityLeft: 6,
    time: "12PM–10PM",
    category: "Bread & pastries",
    diet: "Vegetarian",
    priceNum: 4.99,
    latitude: 40.7105,
    longitude: -74.0070,
    description: "Cakes, ice cream, and desserts",
    phone: "+1 (555) 001-0009",
    menu: getRandomItems(DISH_DATABASE["Bread & pastries"], 4)
  },
  {
    id: 10,
    name: "Healthy Bowls",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=400&auto=format&fit=crop",
    rating: 4.8,
    price: "$7.50",
    originalPriceNum: 15.00,
    quantityLeft: 1,
    time: "6AM–8PM",
    category: "Meals",
    diet: "Vegan",
    priceNum: 7.50,
    latitude: 40.7130,
    longitude: -74.0060,
    description: "Health-conscious bowl restaurant",
    phone: "+1 (555) 001-0010",
    menu: getRandomItems(DISH_DATABASE["Meals"], 4)
  }
];

// Suggested locations for location search
export const SUGGESTED_LOCATIONS = [
  { name: "Times Square", lat: 40.7580, lng: -73.9855 },
  { name: "Central Park", lat: 40.7829, lng: -73.9654 },
  { name: "Brooklyn Bridge", lat: 40.7061, lng: -73.9969 },
  { name: "Empire State Building", lat: 40.7484, lng: -73.9857 },
  { name: "Statue of Liberty", lat: 40.6892, lng: -74.0445 },
  { name: "Grand Central Terminal", lat: 40.7527, lng: -73.9772 },
  { name: "Washington Square Park", lat: 40.7314, lng: -73.9973 },
  { name: "Union Square", lat: 40.7354, lng: -73.9911 }
];

// Categories for filtering
export const FOOD_CATEGORIES = [
  "All",
  "Meals",
  "Bread & pastries",
  "Groceries"
];

// Diet preferences for filtering
export const DIET_OPTIONS = [
  "All",
  "None",
  "Vegetarian",
  "Vegan"
];

/**
 * Get restaurants by category
 */
export const getRestaurantsByCategory = (category) => {
  if (category === "All") return MOCK_RESTAURANTS;
  return MOCK_RESTAURANTS.filter(r => r.category === category);
};

/**
 * Get restaurants by diet preference
 */
export const getRestaurantsByDiet = (diet) => {
  if (diet === "All") return MOCK_RESTAURANTS;
  return MOCK_RESTAURANTS.filter(r => r.diet === diet);
};

/**
 * Filter restaurants with multiple criteria
 */
export const filterRestaurants = (
  restaurants = MOCK_RESTAURANTS,
  { search = '', category = 'All', diet = 'All', minRating = 0, maxPrice = Infinity } = {}
) => {
  return restaurants.filter(r => {
    const matchesSearch = !search || 
      r.name.toLowerCase().includes(search.toLowerCase()) || 
      r.category.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = category === 'All' || r.category === category;
    const matchesDiet = diet === 'All' || r.diet === diet;
    const matchesRating = r.rating >= minRating;
    const matchesPrice = r.priceNum <= maxPrice;
    
    return matchesSearch && matchesCategory && matchesDiet && matchesRating && matchesPrice;
  });
};
