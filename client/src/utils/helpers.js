/**
 * Common Utilities and Helpers
 * Reusable functions for components
 */

/**
 * Format price with currency symbol
 * @param {number} price - Price value
 * @returns {string} Formatted price
 */
export const formatPrice = (price) => {
  return `$${price?.toFixed(2) || '0.00'}`;
};

/**
 * Truncate text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Max length
 * @returns {string} Truncated text with ellipsis
 */
export const truncateText = (text, length = 50) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

/**
 * Get initials from name for avatar
 * @param {string} name - Full name
 * @returns {string} Initials (max 2 chars)
 */
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Format rating with star symbol
 * @param {number} rating - Rating value (1-5)
 * @returns {string} Formatted rating
 */
export const formatRating = (rating) => {
  if (!rating) return 'N/A';
  const stars = Math.round(rating * 2) / 2;
  return `${stars} ★`;
};

/**
 * Check if restaurant is open (simple check)
 * @param {string} time - Time range like "10AM-10PM"
 * @returns {boolean} Whether restaurant is open
 */
export const isOpen = (time) => {
  if (!time) return true;
  try {
    const now = new Date();
    const hours = now.getHours();
    const [start, end] = time.split('–');
    
    const startHour = parseInt(start.trim());
    const endHour = parseInt(end.trim());
    
    return hours >= startHour && hours < endHour;
  } catch {
    return true;
  }
};

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Whether email is valid
 */
export const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Validate phone number
 * @param {string} phone - Phone number
 * @returns {boolean} Whether phone is valid
 */
export const isValidPhone = (phone) => {
  return /^[0-9+\-\s()]{10,15}$/.test(phone?.replace(/\D/g, '') || '');
};

/**
 * Format time for display
 * @param {string} time24 - Time in 24h format or HH:MM AM/PM
 * @returns {string} Formatted time
 */
export const formatTime = (time24) => {
  if (!time24) return '';
  
  // Split time range
  if (time24.includes('–')) {
    return time24; // Already formatted
  }
  
  try {
    const [hours, minutes] = time24.split(':');
    const h = parseInt(hours);
    const m = minutes || '00';
    const period = h >= 12 ? 'PM' : 'AM';
    const displayHours = h % 12 || 12;
    return `${displayHours}:${m} ${period}`;
  } catch {
    return time24;
  }
};

/**
 * Group array items by property
 * @param {Array} items - Array to group
 * @param {string} key - Property to group by
 * @returns {Object} Grouped object
 */
export const groupBy = (items, key) => {
  return items.reduce((acc, item) => {
    const groupKey = item[key];
    if (!acc[groupKey]) acc[groupKey] = [];
    acc[groupKey].push(item);
    return acc;
  }, {});
};

/**
 * Unique items from array
 * @param {Array} items - Array to unique
 * @param {string} key - Property to check uniqueness
 * @returns {Array} Unique items
 */
export const unique = (items, key) => {
  const seen = new Set();
  return items.filter(item => {
    const id = item[key];
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

/**
 * Chunk array into smaller arrays
 * @param {Array} items - Array to chunk
 * @param {number} size - Chunk size
 * @returns {Array<Array>} Chunked array
 */
export const chunk = (items, size) => {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
};

/**
 * Sleep/delay promise
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} Resolved after delay
 */
export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Retry function with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} attempts - Max attempts
 * @param {number} delay - Initial delay in ms
 * @returns {Promise} Result of function
 */
export const retry = async (fn, attempts = 3, delay = 1000) => {
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === attempts - 1) throw error;
      await sleep(delay * Math.pow(2, i)); // Exponential backoff
    }
  }
};

/**
 * Construct query string from object
 * @param {Object} params - Parameters
 * @returns {string} Query string
 */
export const buildQuery = (params) => {
  return Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');
};

/**
 * Safe JSON parse
 * @param {string} json - JSON string
 * @param {any} defaultValue - Default if parse fails
 * @returns {any} Parsed JSON or default value
 */
export const safeJsonParse = (json, defaultValue = null) => {
  try {
    return JSON.parse(json);
  } catch {
    return defaultValue;
  }
};

/**
 * Debounce function (used in useCustom.js hook)
 * @param {Function} fn - Function to debounce
 * @param {number} wait - Wait time in ms
 * @returns {Function} Debounced function
 */
export const debounce = (fn, wait) => {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
};

/**
 * Throttle function
 * @param {Function} fn - Function to throttle
 * @param {number} wait - Wait time in ms
 * @returns {Function} Throttled function
 */
export const throttle = (fn, wait) => {
  let lastCall = 0;
  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= wait) {
      lastCall = now;
      fn(...args);
    }
  };
};

/**
 * Random color generator
 * @returns {string} Random hex color
 */
export const randomColor = () => {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
};

/**
 * Get color based on rating
 * @param {number} rating - Rating 1-5
 * @returns {string} Tailwind color class
 */
export const getRatingColor = (rating) => {
  if (rating >= 4.5) return 'text-green-600';
  if (rating >= 4.0) return 'text-blue-600';
  if (rating >= 3.5) return 'text-yellow-600';
  return 'text-red-600';
};

/**
 * Deep copy object
 * @param {any} obj - Object to copy
 * @returns {any} Deep copy
 */
export const deepCopy = (obj) => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Merge objects/arrays
 * @param {any} target - Target object
 * @param {any} source - Source object to merge
 * @returns {any} Merged object
 */
export const merge = (target, source) => {
  return { ...target, ...source };
};
