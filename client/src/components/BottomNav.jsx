import React, { useContext, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CartContext } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

/**
 * BottomNav Component
 * Premium bottom navigation with animations
 * Features:
 * - Solid background with animations
 * - Smooth hover animations
 * - Active indicator badge
 * - Animated icon transitions
 * - Cart counter badge
 * - Responsive: Bottom nav on mobile, sidebar on desktop
 */
const BottomNav = ({ isSidebar = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount } = useContext(CartContext);
  const { isDarkMode } = useTheme();
  const navRef = useRef(null);

  useEffect(() => {
    if (isSidebar) return undefined;

    const updateNavHeight = () => {
      if (!navRef.current) return;
      document.documentElement.style.setProperty('--app-bottom-nav-height', `${navRef.current.offsetHeight}px`);
    };

    updateNavHeight();

    const resizeObserver = new ResizeObserver(updateNavHeight);
    if (navRef.current) {
      resizeObserver.observe(navRef.current);
    }

    window.addEventListener('resize', updateNavHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateNavHeight);
    };
  }, [isSidebar]);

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
      name: 'Household', 
      path: '/household',
      icon: (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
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
      ref={navRef}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`${
        isSidebar
          ? 'flex flex-col gap-4 sticky top-0 pb-8'
          : 'fixed bottom-0 left-0 w-full border-t border-black/80 bg-black/95 backdrop-blur-md px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.625rem)] flex justify-between items-end z-[9999] shadow-[0_-12px_30px_rgba(0,0,0,0.35)]'
      }`}
    >
      {navItems.map((item) => {
        const isActive = location.pathname.includes(item.path);
        const isCartItem = item.path === '/cart';

        return (
          <motion.div
            key={item.name}
            className={`${
              isSidebar
                ? 'flex flex-row items-center gap-3 w-full px-4 py-3 rounded-lg'
                : 'relative flex-1 flex flex-col items-center justify-center min-w-0'
            }`}
            variants={itemVariants}
            initial="idle"
            whileHover="hover"
            whileTap="tap"
          >
            <motion.button
              onClick={() => navigate(item.path)}
              className={`flex ${isSidebar ? 'flex-row items-center gap-3 w-full' : 'flex-col items-center justify-center'} transition-colors duration-200 relative px-2 py-1 rounded-xl ${
                isActive
                  ? isSidebar
                    ? 'text-white bg-green-600'
                    : 'text-emerald-400'
                  : isSidebar
                    ? 'text-gray-600 hover:text-gray-900'
                    : 'text-gray-400 hover:text-white'
              }`}
              whileHover={{ y: isSidebar ? 0 : -2 }}
              whileTap={{ y: 0 }}
            >
              <motion.div
                animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                transition={isActive ? { duration: 0.6 } : {}}
                className="flex items-center justify-center"
              >
                <span className="scale-90 sm:scale-100">{item.icon}</span>
              </motion.div>
              {isSidebar && (
                <span className="text-sm font-semibold">
                  {item.name}
                </span>
              )}
            </motion.button>

            {/* Active Indicator */}
            {isActive && !isSidebar && (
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

            {/* Label - Mobile Only */}
            {!isSidebar && (
              <motion.span
                className={`text-[11px] leading-none font-semibold tracking-wide mt-0.5 ${
                  isActive ? 'text-white opacity-100' : 'text-gray-400 opacity-90'
                }`}
                animate={isActive ? { scale: 1.1 } : { scale: 1 }}
                transition={{ duration: 0.2 }}
              >
                {item.name}
              </motion.span>
            )}

            {/* Cart Badge */}
            {isCartItem && cartCount > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="absolute -top-1 right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg"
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
