import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * Navbar Component
 * Top navigation bar with gradient background
 * Features:
 * - Gradient background
 * - Smooth animations
 * - Back navigation option
 * - Dark mode support
 */
const Navbar = ({ 
  title = 'FoodHub', 
  showBack = false, 
  onBack = null,
  isDarkMode = false 
}) => {
  const navRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateNavbarHeight = () => {
      if (!navRef.current) return;
      const height = navRef.current.offsetHeight;
      document.documentElement.style.setProperty('--app-navbar-height', `${height}px`);
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 4);
    };

    updateNavbarHeight();
    handleScroll();

    const resizeObserver = new ResizeObserver(updateNavbarHeight);
    if (navRef.current) {
      resizeObserver.observe(navRef.current);
    }

    window.addEventListener('resize', updateNavbarHeight);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateNavbarHeight);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <motion.nav 
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-[999] isolate border-b transition-shadow duration-300 ${
        isDarkMode 
          ? 'bg-gradient-to-r from-gray-900 to-gray-800 border-gray-700'
          : 'bg-gradient-to-r from-green-600 to-emerald-600 border-green-200/20'
      } ${isScrolled ? 'shadow-lg shadow-black/15' : 'shadow-none'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between min-h-[72px]">
        {showBack && onBack && (
          <motion.button
            onClick={onBack}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 font-semibold transition-colors ${
              isDarkMode 
                ? 'text-gray-200 hover:text-white' 
                : 'text-white hover:text-white/90'
            }`}
          >
            <ArrowLeft size={20} />
            <span className="text-sm">Back</span>
          </motion.button>
        )}
        <motion.h1 
          className={`text-xl font-bold flex-1 text-center ${
            isDarkMode ? 'text-white' : 'text-white drop-shadow-sm'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {title}
        </motion.h1>
        <div className="w-6"></div>
      </div>
    </motion.nav>
  );
};

export default Navbar;
