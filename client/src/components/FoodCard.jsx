import React, { useContext, useCallback, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Flame, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { FavoritesContext } from '../context/FavoritesContext';
import CountdownTimer from './CountdownTimer';
import EnvBadge from './EnvBadge';
import {
  calculateUrgency,
  getDiscountPercent,
  estimateCO2Saved,
  estimateMealsSaved,
  getCountdownDisplay
} from '../utils/urgencyUtils';

/**
 * FoodCard Component - Urgency Edition
 * Premium food listing card with urgency indicators & impact metrics
 * Features:
 * - Urgency indicators (time remaining, low stock)
 * - Environmental impact display (CO2, meals saved)
 * - Real-time countdown timer
 * - Smooth hover animations
 * - Gradient overlays
 * - Animated favorite heart
 * - Popularity indicators
 * - Dark mode support
 * - Fully responsive
 */
const FoodCard = ({ 
  restaurant, 
  distance = null, 
  viewMode = 'grid',
  showImpact = true 
}) => {
  const navigate = useNavigate();
  const { isFavorite, addFavorite, removeFavorite } = useContext(FavoritesContext);
  const favorited = isFavorite(restaurant.id);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Calculate urgency metrics
  const urgencyData = useMemo(() => {
    const listing = {
      pickupStart: restaurant.time?.start || new Date().toISOString(),
      pickupEnd: restaurant.time?.end || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      quantity: restaurant.quantityLeft || 5,
      savedCount: restaurant.savedCount || 0
    };
    return calculateUrgency(listing);
  }, [restaurant]);

  // Calculate discount
  const discountPercent = useMemo(() => {
    if (!restaurant.originalPriceNum || !restaurant.priceNum) return 0;
    return getDiscountPercent(restaurant.originalPriceNum, restaurant.priceNum);
  }, [restaurant.originalPriceNum, restaurant.priceNum]);

  // Calculate estimated impact
  const impactMetrics = useMemo(() => {
    const avgFoodWeight = 0.4; // 400g average
    return {
      co2Saved: estimateCO2Saved(avgFoodWeight, restaurant.category?.toLowerCase() || 'produce'),
      mealsSaved: estimateMealsSaved(avgFoodWeight)
    };
  }, [restaurant.category]);

  const handleFavoriteClick = useCallback((e) => {
    e.stopPropagation();
    if (favorited) {
      removeFavorite(restaurant.id);
    } else {
      addFavorite(restaurant);
    }
  }, [favorited, restaurant, addFavorite, removeFavorite]);

  const handleCardClick = useCallback(() => {
    navigate(`/restaurant/${restaurant.id}`);
  }, [navigate, restaurant.id]);

  const cardVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    hover: { y: -8, transition: { duration: 0.3 } }
  };

  const containerClassName = viewMode === 'list'
    ? 'relative z-0 w-full bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-xl overflow-hidden flex-shrink-0 cursor-pointer transition-all duration-300 md:flex'
    : 'relative z-0 w-full bg-white dark:bg-gray-800 rounded-2xl shadow-md hover:shadow-2xl overflow-hidden flex-shrink-0 flex flex-col cursor-pointer transition-all duration-300';

  const hasDiscount = discountPercent > 0;
  const isHotDeal = urgencyData.level === 'hot';
  const isLowStock = restaurant.quantityLeft <= 3;

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      whileTap={{ scale: 0.98 }}
      onClick={handleCardClick}
      className={containerClassName}
    >
      {/* Image Container */}
      <div className={`relative ${viewMode === 'list' ? 'w-full md:w-64 flex-shrink-0 h-44 md:h-auto md:aspect-[4/3]' : 'w-full h-40'} overflow-hidden bg-gray-200`}>
        {/* Image with lazy loading */}
        <motion.img
          src={restaurant.image}
          alt={restaurant.name}
          onLoad={() => setImageLoaded(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: imageLoaded ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="w-full h-full object-cover"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none"
          initial={{ opacity: 0 }}
          whileHover={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />

        {/* Discount & Urgency Badges */}
        <div className="absolute top-3 w-full px-3 flex justify-between items-start pointer-events-none z-10">
          <div className="flex flex-col gap-1.5">
            {hasDiscount && (
              <motion.span
                className={`backdrop-blur-sm px-3 py-1 rounded-md text-[11px] uppercase tracking-wide font-bold text-white shadow-lg flex items-center gap-1 w-max ${
                  discountPercent >= 50 ? 'bg-red-500/95' : discountPercent >= 30 ? 'bg-orange-500/95' : 'bg-green-500/95'
                }`}
                whileHover={{ scale: 1.05 }}
              >
                {discountPercent}% OFF
              </motion.span>
            )}

            {isHotDeal && (
              <motion.span
                className="bg-gradient-to-r from-red-500 to-orange-500 backdrop-blur-sm px-3 py-1 rounded-md text-[11px] uppercase tracking-wide font-bold text-white shadow-lg flex items-center gap-1 w-max"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Hot Deal
              </motion.span>
            )}

            {isLowStock && !isHotDeal && (
              <motion.span
                className="bg-orange-500/95 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] uppercase tracking-wide font-bold text-white shadow-sm animate-pulse flex items-center gap-1 w-max"
              >
                {restaurant.quantityLeft} left
              </motion.span>
            )}
          </div>

          {/* Impact Badge (if enabled and grid view) */}
          {showImpact && viewMode === 'grid' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-right"
            >
              <div className="bg-green-500/90 backdrop-blur-sm px-2 py-1 rounded-md text-[9px] text-white font-bold flex flex-col items-center gap-0.5">
                <span>{impactMetrics.co2Saved}kg CO₂</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Favorite Heart Button */}
        <motion.button
          onClick={handleFavoriteClick}
          className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm w-8 h-8 rounded-full flex items-center justify-center text-lg shadow-lg hover:shadow-xl transition-all z-20"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          animate={favorited ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.3 }}
        >
          <motion.span
            key={favorited ? 'filled' : 'empty'}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.2 }}
            className="inline-block"
          >
            {favorited ? "♥" : "♡"}
          </motion.span>
        </motion.button>

        {/* Bottom Context: Rating, Distance & Countdown */}
        {viewMode === 'grid' && (
        <div className="absolute bottom-3 px-3 w-full space-y-2 z-10">
          <div className="flex justify-between items-center gap-2">
            <motion.div
              className="bg-white/95 dark:bg-gray-700/95 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Star size={12} className="text-yellow-400 fill-yellow-400" />
              <span className="text-gray-800 dark:text-gray-100">{restaurant.rating}</span>
            </motion.div>

            {distance && (
              <motion.div
                className="bg-emerald-600/90 dark:bg-emerald-700/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] uppercase tracking-wider font-bold text-white flex items-center gap-1 shadow-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <MapPin size={10} />
                {distance}
              </motion.div>
            )}
          </div>

          {/* Countdown Timer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="w-full"
          >
            <CountdownTimer
              endTime={restaurant.pickupEnd || new Date(Date.now() + 2 * 60 * 60 * 1000)}
              size="sm"
              showLabel={false}
            />
          </motion.div>
        </div>
        )}
      </div>

      {/* Content Section */}
      <div className={`${viewMode === 'list' ? 'flex flex-1 items-center p-3 gap-3' : 'p-4 flex flex-col flex-1 bg-white relative'}`}>
        
        {viewMode === 'list' && (
          <div className="flex flex-col flex-1 overflow-hidden gap-2">
            <div className="flex justify-between items-start gap-3">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1 truncate">{restaurant.name}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-[10px] uppercase tracking-wider mt-0.5 line-clamp-1 font-bold truncate">{restaurant.category}</p>
              </div>
              {showImpact && (
                <motion.div
                  className="text-right bg-green-50 dark:bg-green-900/20 rounded p-1.5 flex-shrink-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <div className="text-[9px] font-bold text-green-700 dark:text-green-400 flex items-center gap-1">
                    <span>{impactMetrics.co2Saved}kg CO₂</span>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700 p-1 w-max rounded">
              <svg className="w-3 h-3 text-emerald-500 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {urgencyData.timeRemaining > 0 
                ? `${urgencyData.timeRemaining}m left` 
                : 'Ending soon'}
            </div>

            <div className="mt-auto pt-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-base">{restaurant.price}</span>
                {hasDiscount && (
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 line-through font-medium">${restaurant.originalPriceNum.toFixed(2)}</span>
                )}
              </div>
              {(isLowStock || isHotDeal) && (
                <span className="text-[9px] font-bold bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 px-2 py-0.5 rounded">
                  {isHotDeal ? 'Hot' : 'Low stock'}
                </span>
              )}
            </div>
          </div>
        )}

        {viewMode === 'grid' && (
          <>
            {/* Restaurant Name */}
            <motion.h3
              className="font-bold text-gray-900 dark:text-white text-base line-clamp-1 truncate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {restaurant.name}
            </motion.h3>

            {/* Category */}
            <motion.p
              className="text-gray-400 dark:text-gray-500 text-[11px] uppercase tracking-wider mt-0.5 line-clamp-1 font-bold truncate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {restaurant.category}
            </motion.p>

            {/* Time / Urgency Label */}
            <motion.div
              className={`mt-2.5 flex items-center gap-1.5 border px-2 py-1 rounded-md w-max text-xs font-bold ${
                isHotDeal 
                  ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400' 
                  : `bg-rose-50 dark:bg-rose-900/20 border-rose-100 dark:border-rose-800 text-rose-600 dark:text-rose-400`
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                {urgencyData.timeRemaining > 0 
                  ? `${urgencyData.timeRemaining}m left` 
                  : 'Ending soon'}
              </span>
            </motion.div>

            {/* Impact Metrics - If enabled */}
            {showImpact && (
              <motion.div
                className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.22 }}
              >
                <EnvBadge
                  type="combined"
                  co2Saved={impactMetrics.co2Saved}
                  mealsSaved={impactMetrics.mealsSaved}
                  usersSaved={restaurant.savedCount || 0}
                  size="sm"
                  layout="horizontal"
                />
              </motion.div>
            )}

            {/* Footer - Price & Action */}
            <motion.div
              className="mt-auto pt-4 flex justify-between items-end"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
            >
              <div className="flex flex-col">
                {hasDiscount && (
                  <span className="text-[10px] text-gray-400 dark:text-gray-500 line-through font-bold mb-0.5">
                    ${restaurant.originalPriceNum.toFixed(2)}
                  </span>
                )}
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-lg leading-none">{restaurant.price}</span>
              </div>
              
              <button 
                onClick={(e) => { e.stopPropagation(); handleCardClick(); }}
                className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-700 dark:to-gray-600 hover:shadow-lg text-white text-[11px] uppercase tracking-wider font-bold py-2 px-4 rounded-xl transition-all active:scale-95 shadow-md"
              >
                Reserve
              </button>
            </motion.div>
          </>
        )}
      </div>
    </motion.div>
  );
};

// Memoized component to prevent unnecessary re-renders
export default React.memo(FoodCard, (prevProps, nextProps) => {
  return (
    prevProps.restaurant.id === nextProps.restaurant.id &&
    prevProps.distance === nextProps.distance &&
    prevProps.restaurant.rating === nextProps.restaurant.rating &&
    prevProps.viewMode === nextProps.viewMode
  );
});
