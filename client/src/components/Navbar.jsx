import React from 'react';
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
  return (
    <motion.nav 
      className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        isDarkMode 
          ? 'bg-gradient-to-r from-gray-900/95 to-gray-800/95 border-gray-700'
          : 'bg-gradient-to-r from-green-600/95 to-emerald-600/95 border-green-200/20 shadow-lg'
      }`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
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
