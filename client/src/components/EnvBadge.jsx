/**
 * EnvBadge Component
 * Displays environmental impact metrics on food cards
 * Shows CO2 saved, meals saved, and user count
 * Features:
 * - Animated counters
 * - Multiple display variants
 * - Responsive sizing
 */

import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Users, BarChart3 } from 'lucide-react';

const EnvBadge = ({
  type = 'combined', // 'co2', 'meals', 'users', 'combined'
  co2Saved = 0,
  mealsSaved = 0,
  usersSaved = 0,
  size = 'md',
  layout = 'horizontal' // 'horizontal', 'vertical', 'stacked'
}) => {
  const sizeClasses = {
    sm: {
      container: 'px-2 py-1 text-xs gap-1',
      icon: 12,
      badge: 'w-5 h-5'
    },
    md: {
      container: 'px-3 py-2 text-sm gap-2',
      icon: 16,
      badge: 'w-6 h-6'
    },
    lg: {
      container: 'px-4 py-3 text-base gap-3',
      icon: 20,
      badge: 'w-8 h-8'
    }
  };

  const sizeCfg = sizeClasses[size];

  // Combined badge showing all metrics
  const CombinedBadge = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex ${layout === 'horizontal' ? 'flex-row' : 'flex-col'} gap-2 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border border-green-200 ${sizeCfg.container} backdrop-blur-sm`}
    >
      {/* CO2 Saved */}
      <div className="flex items-center gap-1 bg-white/50 rounded-md px-2 py-1">
        <Leaf size={sizeCfg.icon} className="text-green-600" />
        <span className="font-semibold text-green-700">{co2Saved}kg</span>
      </div>

      {/* Meals Saved */}
      <div className="flex items-center gap-1 bg-white/50 rounded-md px-2 py-1">
        <BarChart3 size={sizeCfg.icon} className="text-emerald-600" />
        <span className="font-semibold text-emerald-700">{mealsSaved}</span>
      </div>

      {/* Users Saved */}
      {usersSaved > 0 && (
        <div className="flex items-center gap-1 bg-white/50 rounded-md px-2 py-1">
          <Users size={sizeCfg.icon} className="text-teal-600" />
          <span className="font-semibold text-teal-700">{usersSaved}+</span>
        </div>
      )}
    </motion.div>
  );

  // Single metric badges
  const SingleBadge = ({ icon: Icon, value, unit, color, bgColor }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`flex items-center gap-1.5 ${bgColor} rounded-lg ${sizeCfg.container} backdrop-blur-sm`}
    >
      <Icon size={sizeCfg.icon} className={color} />
      <span className={`font-semibold ${color}`}>
        {value}
        <span className="text-xs opacity-75 ml-0.5">{unit}</span>
      </span>
    </motion.div>
  );

  switch (type) {
    case 'combined':
      return <CombinedBadge />;
    case 'co2':
      return (
        <SingleBadge
          icon={Leaf}
          value={co2Saved}
          unit="kg CO₂"
          color="text-green-600"
          bgColor="bg-green-50 border border-green-200"
        />
      );
    case 'meals':
      return (
        <SingleBadge
          icon={BarChart3}
          value={mealsSaved}
          unit="meals"
          color="text-emerald-600"
          bgColor="bg-emerald-50 border border-emerald-200"
        />
      );
    case 'users':
      return (
        <SingleBadge
          icon={Users}
          value={usersSaved}
          unit="saved"
          color="text-teal-600"
          bgColor="bg-teal-50 border border-teal-200"
        />
      );
    default:
      return null;
  }
};

export default EnvBadge;
