import React, { useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

/**
 * BottomNav Component
 * Premium bottom navigation with blur effect and animations
 * Features:
 * - Glassmorphism background with blur
 * - Smooth hover animations
 * - Active indicator badge
 * - Animated icon transitions
 * - Cart counter badge
 */
const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useContext(CartContext);
  const { isDarkMode } = useTheme();

  const navItems = [
    { 
      name: 'Discover', 
      path: '/home',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      name: 'Browse', 
      path: '/browse',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      name: 'Favorites', 
      path: '/favorites',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      name: 'Cart', 
      path: '/cart',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 6H6.28l-.31-1.243A1 1 0 005 3H3z" clipRule="evenodd" />
          <path fillRule="evenodd" d="M16 16a2 2 0 11-4 0 2 2 0 014 0zM4 12a2 2 0 11-4 0 2 2 0 014 0z" clipRule="evenodd" />
        </svg>
      )
    },
    { 
      name: 'Profile', 
      path: '/profile',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      )
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0, y: 100 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: 'easeOut'
      }
    }
  };

  const itemVariants = {
    idle: { scale: 1 },
    hover: { scale: 1.1, transition: { duration: 0.2 } },
    tap: { scale: 0.95 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`fixed bottom-0 left-0 right-0 max-w-md mx-auto w-full ${
        isDarkMode
          ? 'bg-gradient-to-t from-gray-900/98 to-gray-800/95'
          : 'bg-gradient-to-t from-white/98 to-white/95'
      } backdrop-blur-xl border-t ${
        isDarkMode ? 'border-gray-700/50' : 'border-white/20'
      } px-4 py-3 flex justify-around items-center z-50 shadow-2xl`}
    >
      {navItems.map((item) => {
        const isActive = location.pathname.includes(item.path);
        const isCartItem = item.path === '/cart';

        return (
          <motion.div
            key={item.name}
            className="relative flex flex-col items-center justify-center"
            variants={itemVariants}
            initial="idle"
            whileHover="hover"
            whileTap="tap"
          >
            <motion.button
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center transition-colors duration-200 relative p-2 rounded-xl ${
                isActive
                  ? isDarkMode
                    ? 'text-green-400'
                    : 'text-green-600'
                  : isDarkMode
                    ? 'text-gray-500 hover:text-gray-400'
                    : 'text-gray-500 hover:text-gray-700'
              }`}
              whileHover={{ y: -2 }}
              whileTap={{ y: 0 }}
            >
              <motion.div
                animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                transition={isActive ? { duration: 0.6 } : {}}
              >
                {item.icon}
              </motion.div>
            </motion.button>

            {/* Active Indicator */}
            {isActive && (
              <motion.div
                layoutId="active-indicator"
                className={`absolute top-0 h-1 rounded-full bg-gradient-to-r ${
                  isDarkMode
                    ? 'from-green-500 to-green-400'
                    : 'from-green-600 to-emerald-500'
                }`}
                initial={{ width: 0 }}
                animate={{ width: 24 }}
                transition={{ duration: 0.3 }}
              />
            )}

            {/* Label */}
            <motion.span
              className={`text-[9px] font-bold tracking-wider mt-0.5 ${
                isActive ? 'opacity-100' : 'opacity-70'
              }`}
              animate={isActive ? { scale: 1.1 } : { scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {item.name}
            </motion.span>

            {/* Cart Badge */}
            {isCartItem && cartCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg"
              >
                {cartCount > 99 ? '99+' : cartCount}
              </motion.div>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default BottomNav;
