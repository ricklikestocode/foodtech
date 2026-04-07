import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * SearchBar Component
 * Modern search bar with glassmorphism effect
 * Features:
 * - Glassmorphism blur effect
 * - Focus animations
 * - Search icon animations
 * - Clear button
 * - Search suggestions overlay
 */
const SearchBar = ({
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder = "Search restaurants...",
  suggestions = [],
  onSuggestionClick,
  isDarkMode = false,
  showSuggestions = false
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  return (
    <div className="relative w-full">
      <motion.div
        className={`relative rounded-full backdrop-blur-md transition-all duration-300 border ${
          isFocused
            ? isDarkMode
              ? 'bg-gray-700/60 border-gray-500 shadow-lg shadow-gray-900/30'
              : 'bg-white/50 border-white/80 shadow-lg shadow-green-500/20'
            : isDarkMode
              ? 'bg-gray-700/40 border-gray-600/50'
              : 'bg-white/40 border-white/60 shadow-md'
        }`}
        animate={{
          scale: isFocused ? 1.02 : 1,
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="flex items-center gap-3 px-4 py-3">
          {/* Search Icon */}
          <motion.div
            animate={{ rotate: isFocused ? 0 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <Search
              size={18}
              className={`flex-shrink-0 transition-colors ${
                isFocused
                  ? isDarkMode
                    ? 'text-green-400'
                    : 'text-green-600'
                  : isDarkMode
                    ? 'text-gray-500'
                    : 'text-gray-400'
              }`}
            />
          </motion.div>

          {/* Input */}
          <input
            type="text"
            value={value}
            onChange={onChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={placeholder}
            className={`flex-1 bg-transparent outline-none text-sm font-medium transition-colors ${
              isDarkMode
                ? 'text-white placeholder-gray-500'
                : 'text-gray-800 placeholder-gray-400'
            }`}
          />

          {/* Clear Button */}
          <AnimatePresence>
            {value && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => onChange({ target: { value: '' } })}
                className={`text-lg transition-colors flex-shrink-0 ${
                  isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-400 hover:text-gray-600'
                }`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X size={18} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Focus indicator line */}
        {isFocused && (
          <motion.div
            className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full"
            layoutId="focus-line"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ scaleX: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
      </motion.div>

      {/* Suggestions Dropdown */}
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`absolute top-full left-0 right-0 mt-2 rounded-2xl border backdrop-blur-md overflow-hidden z-50 ${
              isDarkMode
                ? 'bg-gray-700/80 border-gray-600/50'
                : 'bg-white/80 border-white/60 shadow-lg'
            }`}
          >
            {suggestions.map((suggestion, idx) => (
              <motion.button
                key={idx}
                onClick={() => onSuggestionClick?.(suggestion)}
                className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:${
                  isDarkMode ? 'bg-gray-600/50' : 'bg-green-50'
                } transition-colors ${
                  idx > 0 ? `border-t ${isDarkMode ? 'border-gray-600/30' : 'border-gray-100'}` : ''
                }`}
                whileHover={{ paddingLeft: '1.25rem' }}
              >
                <Search size={16} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
                <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                  {suggestion}
                </span>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
