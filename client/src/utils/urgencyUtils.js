/**
 * Urgency Calculation Utilities
 * Determines food listing urgency based on time, quantity, and popularity
 * Used for sorting, highlighting, and creating FOMO
 */

/**
 * Calculate urgency level
 * @param {Object} listing - Food listing object
 * @returns {Object} - { level: 'hot'|'warm'|'cold', score: 0-100, label: string }
 */
export const calculateUrgency = (listing) => {
  const now = new Date();
  const startTime = new Date(listing.pickupStart);
  const endTime = new Date(listing.pickupEnd);
  
  // Time until pickup starts
  const timeUntilPickup = startTime - now;
  const pickupDuration = endTime - startTime;
  
  // Calculate time remaining as percentage
  const timeRemaining = endTime - now;
  const timeRemainingPercent = (timeRemaining / pickupDuration) * 100;
  
  let urgencyScore = 0;
  
  // Factor 1: Time urgency (0-40 points)
  // More urgent if closer to end time
  if (timeRemainingPercent > 75) {
    urgencyScore += 10; // Plenty of time
  } else if (timeRemainingPercent > 50) {
    urgencyScore += 20; // Moderate
  } else if (timeRemainingPercent > 25) {
    urgencyScore += 30; // Urgent
  } else {
    urgencyScore += 40; // Very urgent (last 25%)
  }
  
  // Factor 2: Quantity scarcity (0-30 points)
  // Lower quantity = more urgent
  if (listing.quantity <= 1) {
    urgencyScore += 30; // Last 1-2 items
  } else if (listing.quantity <= 3) {
    urgencyScore += 20; // Few left
  } else if (listing.quantity <= 5) {
    urgencyScore += 10; // Some left
  }
  
  // Factor 3: Popularity (0-30 points)
  // More views/saves = trending
  const savedCount = listing.savedCount || 0;
  if (savedCount >= 50) {
    urgencyScore += 30; // Very popular
  } else if (savedCount >= 20) {
    urgencyScore += 20; // Popular
  } else if (savedCount >= 5) {
    urgencyScore += 10; // Getting popular
  }
  
  // Determine level
  let level = 'cold';
  let label = 'Available';
  let emoji = '🕐';
  
  if (urgencyScore >= 70) {
    level = 'hot';
    emoji = '•';
    label = 'Hottest Deal';
  } else if (urgencyScore >= 40) {
    level = 'warm';
    emoji = '';
    label = 'Limited Stock';
  }
  
  return {
    level,
    score: urgencyScore,
    label,
    emoji,
    timeRemaining: Math.max(0, Math.round(timeRemaining / 1000 / 60)), // Minutes left
    estimatedPickup: getEstimatedPickupLabel(startTime, endTime)
  };
};

/**
 * Get human-readable pickup time
 * @param {Date} startTime
 * @param {Date} endTime
 * @returns {string} - "6PM - 8PM Today" or "6PM Tomorrow"
 */
export const getEstimatedPickupLabel = (startTime, endTime) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const startDate = new Date(startTime.getFullYear(), startTime.getMonth(), startTime.getDate());
  
  const startTimeStr = startTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  const endTimeStr = endTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  
  let dateLabel = '';
  if (startDate.getTime() === today.getTime()) {
    dateLabel = 'Today';
  } else if (startDate.getTime() === tomorrow.getTime()) {
    dateLabel = 'Tomorrow';
  } else {
    dateLabel = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  
  return `${startTimeStr} - ${endTimeStr} ${dateLabel}`;
};

/**
 * Get countdown display
 * @param {Date} endTime
 * @returns {string} - "45 minutes left" or "EXPIRED"
 */
export const getCountdownDisplay = (endTime) => {
  const now = new Date();
  const timeLeft = endTime - now;
  
  if (timeLeft <= 0) {
    return 'EXPIRED';
  }
  
  const minutesLeft = Math.floor(timeLeft / 1000 / 60);
  const hoursLeft = Math.floor(minutesLeft / 60);
  
  if (hoursLeft > 0) {
    const remaining = minutesLeft % 60;
    return `${hoursLeft}h ${remaining}m left`;
  }
  
  return `${minutesLeft}m left`;
};

/**
 * Sort listings by urgency
 * @param {Array} listings
 * @param {string} sortBy - 'urgency', 'discount', 'distance', 'trending'
 * @returns {Array} - Sorted listings
 */
export const sortListings = (listings, sortBy = 'urgency') => {
  const listingsWithUrgency = listings.map(listing => ({
    ...listing,
    urgency: calculateUrgency(listing)
  }));
  
  const sorted = [...listingsWithUrgency];
  
  switch (sortBy) {
    case 'urgency':
      return sorted.sort((a, b) => b.urgency.score - a.urgency.score);
    case 'discount':
      return sorted.sort((a, b) => {
        const discountA = ((a.originalPrice - a.discountedPrice) / a.originalPrice) * 100;
        const discountB = ((b.originalPrice - b.discountedPrice) / b.originalPrice) * 100;
        return discountB - discountA;
      });
    case 'trending':
      return sorted.sort((a, b) => (b.savedCount || 0) - (a.savedCount || 0));
    case 'distance':
      return sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    default:
      return sorted;
  }
};

/**
 * Get discount percentage
 * @param {number} originalPrice
 * @param {number} discountedPrice
 * @returns {number} - Discount percentage (0-100)
 */
export const getDiscountPercent = (originalPrice, discountedPrice) => {
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

/**
 * Calculate estimated CO2 saved
 * Based on food weight and carbon footprint
 * @param {number} foodWeight - in kg
 * @param {string} category - 'meat', 'dairy', 'produce', 'bakery'
 * @returns {number} - CO2 saved in kg
 */
export const estimateCO2Saved = (foodWeight, category = 'produce') => {
  // Approximate carbon footprint by food category (kg CO2e per kg food)
  const carbonFootprint = {
    meat: 27,      // Beef/lamb has highest impact
    dairy: 1.9,    // Milk, cheese
    produce: 0.5,  // Fruits, vegetables (lowest)
    bakery: 0.8,   // Bread, pastries
    processed: 1.2 // Packaged foods
  };
  
  const footprint = carbonFootprint[category] || 1;
  return Number((foodWeight * footprint).toFixed(2));
};

/**
 * Calculate meals saved (estimate based on food weight)
 * @param {number} foodWeight - in kg
 * @returns {number} - Estimated number of meals
 */
export const estimateMealsSaved = (foodWeight) => {
  // Average meal weight: 300-400g
  const avgMealWeight = 0.35; // kg
  return Math.round(foodWeight / avgMealWeight);
};

/**
 * Generate badge content for urgency/discount
 * @param {Object} listing
 * @returns {Object} - { primary: string, secondary: string, color: string }
 */
export const generateBadges = (listing) => {
  const urgency = calculateUrgency(listing);
  const discount = getDiscountPercent(listing.originalPrice, listing.discountedPrice);
  
  return {
    primary: {
      text: `${discount}% OFF`,
      color: discount >= 50 ? 'red' : discount >= 30 ? 'orange' : 'green'
    },
    secondary: {
      text: urgency.emoji,
      label: urgency.label,
      color: urgency.level === 'hot' ? 'red' : urgency.level === 'warm' ? 'orange' : 'gray'
    },
    tertiary: {
      text: getCountdownDisplay(new Date(listing.pickupEnd)),
      color: 'purple'
    }
  };
};

/**
 * Check if listing is still valid
 * @param {Object} listing
 * @returns {boolean}
 */
export const isListingValid = (listing) => {
  const now = new Date();
  const endTime = new Date(listing.pickupEnd);
  
  return endTime > now && listing.quantity > 0;
};

export default {
  calculateUrgency,
  getEstimatedPickupLabel,
  getCountdownDisplay,
  sortListings,
  getDiscountPercent,
  estimateCO2Saved,
  estimateMealsSaved,
  generateBadges,
  isListingValid
};
