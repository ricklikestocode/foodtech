import React from 'react';
import { motion } from 'framer-motion';

const CATEGORIES = [
  "All",
  "Meals",
  "Bread & pastries",
  "Groceries",
  "Flowers & plants",
  "Pet food"
];

/**
 * CategoryTabs Component
 * Modern category filter with smooth animations
 * Features:
 * - Smooth transition animations
 * - Active indicator
 * - Responsive scrolling
 * - Touch-friendly spacing
 */
const CategoryTabs = ({ activeTab, setActiveTab, isDarkMode = false, onTabChange }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handleTabClick = (category) => {
    setActiveTab(category);
    onTabChange?.(category);
  };

  return (
    <motion.div
      className={`flex overflow-x-auto hide-scrollbar gap-2 px-4 pb-3 pt-3 ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-r from-green-50 to-emerald-50'
      }`}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {CATEGORIES.map((category, index) => (
        <motion.button
          key={category}
          onClick={() => handleTabClick(category)}
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex-shrink-0"
        >
          <motion.div
            className={`whitespace-nowrap px-4 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === category
                ? isDarkMode
                  ? 'bg-green-600 text-white shadow-lg shadow-green-600/30'
                  : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30'
                : isDarkMode
                  ? 'bg-gray-800 text-gray-300 border border-gray-700 hover:bg-gray-700'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-white hover:shadow-md'
            }`}
            layout
            layoutId={activeTab === category ? `active-tab-${index}` : undefined}
          >
            {category}
          </motion.div>
        </motion.button>
      ))}
    </motion.div>
  );
};

export default CategoryTabs;
