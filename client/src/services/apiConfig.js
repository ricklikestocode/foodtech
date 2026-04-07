/**
 * API Configuration
 * Centralized API endpoints and settings
 */

const API_CONFIG = {
  // Base URL for backend API
  BASE_URL: process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api',
  
  // External API Keys
  GOOGLE_PLACES_API_KEY: process.env.REACT_APP_GOOGLE_PLACES_API_KEY,
  FIREBASE_API_KEY: process.env.REACT_APP_FIREBASE_API_KEY,
  
  // App Settings
  DEFAULT_RADIUS_KM: parseInt(process.env.REACT_APP_DEFAULT_RADIUS_KM || '5'),
  SEARCH_DEBOUNCE_MS: parseInt(process.env.REACT_APP_SEARCH_DEBOUNCE_MS || '300'),
  MAX_DISTANCE_KM: parseInt(process.env.REACT_APP_MAX_DISTANCE_KM || '15'),
  
  // Feature Flags
  ENABLE_DARK_MODE: process.env.REACT_APP_ENABLE_DARK_MODE === 'true',
  ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
  
  // API Endpoints
  ENDPOINTS: {
    // Restaurants
    RESTAURANTS: '/restaurants',
    RESTAURANTS_SEARCH: '/restaurants/search',
    RESTAURANTS_NEARBY: '/restaurants/nearby',
    RESTAURANT_DETAIL: (id) => `/restaurants/${id}`,
    RESTAURANT_FOODS: (id) => `/restaurants/${id}/foods`,
    RESTAURANTS_LIVE_FOODS: '/restaurants/live-foods',
    
    // Orders
    ORDERS: '/orders',
    ORDER_DETAIL: (id) => `/orders/${id}`,
    
    // Users
    USERS: '/users',
    USER_PROFILE: '/users/profile',
    USER_FAVORITES: '/users/favorites',
    
    // Cart
    CART: '/cart',
    
    // Auth
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    VERIFY_OTP: '/auth/verify-otp'
  },
  
  // Timeout settings (ms)
  TIMEOUT: 10000,
  
  // Retry settings
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000
};

export default API_CONFIG;
