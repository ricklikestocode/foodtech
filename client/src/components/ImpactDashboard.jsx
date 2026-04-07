/**
 * Impact Dashboard Component
 * Shows user's environmental and social impact
 * Features:
 * - Personal impact metrics
 * - Badge collection
 * - Leaderboard ranking
 * - Milestone progress
 * - Shareable impact stats
 */

import React, { useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ImpactContext, useImpact } from '../context/ImpactContext';
import { useAuth } from '../context/AuthContext';
import { Share2, Trophy, Leaf, TrendingUp, Award, Target } from 'lucide-react';
import EnvBadge from './EnvBadge';

const ImpactDashboard = () => {
  const { userStats, globalStats, badges, leaderboard, getMilestoneProgress } = useImpact();
  const { user } = useAuth?.() || {};

  // Determine user's rank
  const userRank = leaderboard.findIndex(l => l.userId === user?.id) + 1;
  const userRankPercentile = ((userRank / leaderboard.length) * 100).toFixed(0);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  const mealsProgress = getMilestoneProgress('meals');
  const co2Progress = getMilestoneProgress('co2');

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6 pb-20"
    >
      {/* Header */}
      <motion.div variants={item} className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 rounded-2xl">
        <h1 className="text-2xl font-bold mb-2">Your Impact</h1>
        <p className="text-green-100">Making a difference, one meal at a time</p>
      </motion.div>

      {/* Main Metrics Grid */}
      <motion.div variants={item} className="grid grid-cols-2 gap-4">
        {/* Meals Saved */}
        <MetricCard
          icon={<Trophy className="text-amber-600" size={32} />}
          value={userStats.mealsSaved}
          label="Meals Saved"
          color="amber"
          progress={mealsProgress}
        />

        {/* CO2 Prevented */}
        <MetricCard
          icon={<Leaf className="text-green-600" size={32} />}
          value={`${userStats.co2Prevented}kg`}
          label="CO₂ Prevented"
          color="green"
          progress={co2Progress}
        />

        {/* Cost Saved */}
        <MetricCard
          icon={<TrendingUp className="text-blue-600" size={32} />}
          value={`$${userStats.costSaved.toFixed(2)}`}
          label="Money Saved"
          color="blue"
        />

        {/* Orders */}
        <MetricCard
          icon={<Target className="text-purple-600" size={32} />}
          value={userStats.ordersCount}
          label="Orders Completed"
          color="purple"
        />
      </motion.div>

      {/* Global Impact */}
      <motion.div variants={item} className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
          <Leaf size={20} className="text-blue-600" />
          Platform Impact
        </h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          <StatBoxSmall
            value={globalStats.totalMealsSaved?.toLocaleString() || 0}
            label="Meals"
          />
          <StatBoxSmall
            value={`${globalStats.totalCO2Prevented?.toLocaleString() || 0}kg`}
            label="CO₂"
          />
          <StatBoxSmall
            value={globalStats.totalUsers?.toLocaleString() || 0}
            label="Users"
          />
        </div>
      </motion.div>

      {/* Leaderboard Position */}
      {userRank > 0 && (
        <motion.div variants={item} className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-gray-600">Your Rank</h4>
              <p className="text-2xl font-bold text-purple-600">#{userRank}</p>
              <p className="text-xs text-gray-600">Top {userRankPercentile}%</p>
            </div>
            <div className="text-4xl">🏅</div>
          </div>
        </motion.div>
      )}

      {/* Badges Section */}
      <motion.div variants={item}>
        <h3 className="font-semibold text-lg mb-3">Your Badges</h3>
        {badges.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {badges.map((badge) => (
              <BadgeCard key={badge.id} badge={badge} />
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <Award size={48} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-600">Complete orders to unlock badges</p>
          </div>
        )}
      </motion.div>

      {/* Milestones */}
      <motion.div variants={item}>
        <h3 className="font-semibold text-lg mb-3">Next Milestones</h3>
        <div className="space-y-3">
          {mealsProgress.target > mealsProgress.current && (
            <MilestoneProgressBar
              label={`${mealsProgress.current} / ${mealsProgress.target} meals saved`}
              progress={mealsProgress.progress}
              icon="Meals"
            />
          )}
          {co2Progress.target > co2Progress.current && (
            <MilestoneProgressBar
              label={`${co2Progress.current}kg / ${co2Progress.target}kg CO₂`}
              progress={co2Progress.progress}
              icon="leaf"
            />
          )}
        </div>
      </motion.div>

      {/* Share Impact */}
      <motion.button
        variants={item}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
        onClick={() => {
          const text = `I've saved ${userStats.mealsSaved} meals and prevented ${userStats.co2Prevented}kg of CO2 with Conscious Eats! Join me: [link]`;
          navigator.share?.({
            title: 'My Impact',
            text,
            url: window.location.href
          });
        }}
      >
        <Share2 size={20} />
        Share Your Impact
      </motion.button>
    </motion.div>
  );
};

/**
 * Individual Metric Card
 */
const MetricCard = ({ icon, value, label, color, progress }) => {
  const colorClasses = {
    amber: 'bg-amber-50 border-amber-200',
    green: 'bg-green-50 border-green-200',
    blue: 'bg-blue-50 border-blue-200',
    purple: 'bg-purple-50 border-purple-200'
  };

  return (
    <div className={`${colorClasses[color]} border rounded-lg p-4`}>
      <div className="flex justify-between items-start mb-2">
        {icon}
        {progress && <ProgressRing progress={progress.progress} />}
      </div>
      <div className="text-2xl font-bold text-gray-900">{value}</div>
      <div className="text-xs text-gray-600 mt-1">{label}</div>
    </div>
  );
};

/**
 * Small stat box
 */
const StatBoxSmall = ({ value, label }) => (
  <div>
    <div className="font-bold text-lg text-blue-900">{value}</div>
    <div className="text-xs text-blue-700">{label}</div>
  </div>
);

/**
 * Badge Card
 */
const BadgeCard = ({ badge }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white border-2 border-yellow-400 rounded-lg p-4 text-center shadow-lg"
  >
    <div className="text-4xl mb-2 font-bold text-yellow-600">
      {badge.emoji ? badge.emoji : 'Trophy'}
    </div>
    <h4 className="font-bold text-sm text-gray-900">{badge.name}</h4>
    <p className="text-xs text-gray-600 mt-1">{badge.description}</p>
    {badge.points && (
      <div className="mt-2 text-yellow-600 font-semibold text-xs">+{badge.points}pts</div>
    )}
  </motion.div>
);

/**
 * Progress Ring
 */
const ProgressRing = ({ progress }) => {
  const circumference = 2 * Math.PI * 20;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-12 h-12">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 60 60">
        <circle
          cx="30"
          cy="30"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-gray-300"
        />
        <motion.circle
          cx="30"
          cy="30"
          r="20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-green-500 transition-all"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-bold">
        {progress}%
      </div>
    </div>
  );
};

/**
 * Milestone Progress Bar
 */
const MilestoneProgressBar = ({ label, progress, icon }) => (
  <div className="bg-gray-50 rounded-lg p-3">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm font-semibold text-gray-900">{icon} {label}</span>
      <span className="text-xs font-bold text-green-600">{progress}%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="bg-gradient-to-r from-green-500 to-emerald-500 h-full"
      />
    </div>
  </div>
);

export default ImpactDashboard;
