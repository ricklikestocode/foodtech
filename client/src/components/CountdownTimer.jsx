/**
 * CountdownTimer Component
 * Shows time remaining for food pickup with visual urgency indicator
 * Features:
 * - Real-time countdown
 * - Color changes based on urgency
 * - Smooth animation
 * - Responsive design
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, AlertCircle } from 'lucide-react';

const CountdownTimer = ({ 
  endTime, 
  startTime,
  onExpire,
  size = 'md',
  showLabel = true 
}) => {
  const [timeRemaining, setTimeRemaining] = useState('');
  const [isExpired, setIsExpired] = useState(false);
  const [urgencyColor, setUrgencyColor] = useState('text-blue-600');

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const end = new Date(endTime);
      const timeLeft = end - now;

      if (timeLeft <= 0) {
        setIsExpired(true);
        setTimeRemaining('Expired');
        setUrgencyColor('text-red-600');
        onExpire?.();
        return;
      }

      const minutes = Math.floor(timeLeft / 1000 / 60);
      const hours = Math.floor(minutes / 60);
      const remainingMinutes = minutes % 60;
      const seconds = Math.floor((timeLeft / 1000) % 60);

      // Update color based on urgency
      if (minutes <= 15) {
        setUrgencyColor('text-red-600 animate-pulse');
        if (minutes === 0) {
          setTimeRemaining(`${seconds}s`);
        } else {
          setTimeRemaining(`${minutes}m ${seconds}s`);
        }
      } else if (minutes <= 45) {
        setUrgencyColor('text-orange-500');
        setTimeRemaining(`${minutes}m`);
      } else if (hours > 0) {
        setUrgencyColor('text-blue-600');
        setTimeRemaining(`${hours}h ${remainingMinutes}m`);
      } else {
        setUrgencyColor('text-green-600');
        setTimeRemaining(`${minutes}m`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [endTime, onExpire]);

  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-2',
    lg: 'text-base px-4 py-2'
  };

  if (isExpired) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex items-center gap-2 ${sizeClasses[size]} rounded-lg bg-red-50 ${urgencyColor} font-semibold`}
      >
        <AlertCircle size={16} />
        <span>Pickup ended</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex items-center gap-2 ${sizeClasses[size]} rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 ${urgencyColor} font-semibold border border-current border-opacity-20`}
    >
      <Clock size={16} className="flex-shrink-0" />
      <div className="flex flex-col">
        {showLabel && <span className="text-xs opacity-75 font-normal">Time left</span>}
        <span className="tabular-nums">{timeRemaining}</span>
      </div>
    </motion.div>
  );
};

export default CountdownTimer;
