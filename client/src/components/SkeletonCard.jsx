import React from 'react';
import { motion } from 'framer-motion';

/**
 * SkeletonCard Component
 * Loading placeholder with smooth shimmer animation
 * Used while restaurant data is being fetched
 */
const SkeletonCard = ({ viewMode = 'grid', isDarkMode = false }) => {
  const shimmerAnimation = {
    initial: { backgroundPosition: '200% 0' },
    animate: { backgroundPosition: '-200% 0' },
    transition: {
      repeat: Infinity,
      duration: 1.5,
      ease: 'linear'
    }
  };

  const baseClasses = `bg-white rounded-2xl shadow-md overflow-hidden ${
    isDarkMode ? 'bg-gray-800' : 'bg-white'
  }`;

  const shimmerClasses = `bg-gradient-to-r ${
    isDarkMode
      ? 'from-gray-800 via-gray-700 to-gray-800'
      : 'from-gray-200 via-gray-100 to-gray-200'
  } bg-[200%_0] h-full`;

  if (viewMode === 'list') {
    return (
      <motion.div
        className={`${baseClasses} flex h-32`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Image Skeleton */}
        <motion.div
          className="w-40 h-full"
          variants={shimmerAnimation}
          animate="animate"
        >
          <div className={shimmerClasses} />
        </motion.div>

        {/* Content Skeleton */}
        <div className="flex-1 p-4 space-y-3 flex flex-col justify-between">
          <div>
            <motion.div
              className="h-4 rounded-lg w-3/4 mb-2"
              variants={shimmerAnimation}
              animate="animate"
            >
              <div className={shimmerClasses} />
            </motion.div>

            <motion.div
              className="h-3 rounded-lg w-1/2"
              variants={shimmerAnimation}
              animate="animate"
            >
              <div className={shimmerClasses} />
            </motion.div>
          </div>

          <div className="flex gap-2">
            <motion.div
              className="h-3 rounded-lg w-16"
              variants={shimmerAnimation}
              animate="animate"
            >
              <div className={shimmerClasses} />
            </motion.div>
            <motion.div
              className="h-3 rounded-lg w-16 ml-auto"
              variants={shimmerAnimation}
              animate="animate"
            >
              <div className={shimmerClasses} />
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Grid view
  return (
    <motion.div
      className={`${baseClasses} flex flex-col`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Image Skeleton */}
      <motion.div
        className="w-full h-40"
        variants={shimmerAnimation}
        animate="animate"
      >
        <div className={shimmerClasses} />
      </motion.div>

      {/* Content Skeleton */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        {/* Name line */}
        <motion.div
          className="h-4 rounded-lg w-3/4"
          variants={shimmerAnimation}
          animate="animate"
        >
          <div className={shimmerClasses} />
        </motion.div>

        {/* Category line */}
        <motion.div
          className="h-3 rounded-lg w-1/2"
          variants={shimmerAnimation}
          animate="animate"
        >
          <div className={shimmerClasses} />
        </motion.div>

        {/* Time line */}
        <motion.div
          className="h-3 rounded-lg w-2/5"
          variants={shimmerAnimation}
          animate="animate"
        >
          <div className={shimmerClasses} />
        </motion.div>

        {/* Footer - Price and tag */}
        <div className="mt-auto pt-3 flex justify-between items-end">
          <motion.div
            className="h-5 rounded-lg w-20"
            variants={shimmerAnimation}
            animate="animate"
          >
            <div className={shimmerClasses} />
          </motion.div>
          <motion.div
            className="h-6 rounded-full w-16"
            variants={shimmerAnimation}
            animate="animate"
          >
            <div className={shimmerClasses} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

/**
 * SkeletonGrid Component
 * Grid layout skeleton loader
 */
export const SkeletonGrid = ({ count = 4, isDarkMode = false }) => {
  return (
    <div className="grid grid-cols-2 gap-3">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} viewMode="grid" isDarkMode={isDarkMode} />
      ))}
    </div>
  );
};

/**
 * SkeletonHorizontal Component
 * Horizontal scroll skeleton loader
 */
export const SkeletonHorizontal = ({ count = 3, isDarkMode = false }) => {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex-shrink-0 w-64">
          <SkeletonCard viewMode="grid" isDarkMode={isDarkMode} />
        </div>
      ))}
    </div>
  );
};

/**
 * SkeletonListView Component
 * List layout skeleton loader
 */
export const SkeletonListView = ({ count = 3, isDarkMode = false }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} viewMode="list" isDarkMode={isDarkMode} />
      ))}
    </div>
  );
};

export default SkeletonCard;
