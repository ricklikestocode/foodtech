/**
 * Impact Context
 * Tracks user's environmental and social impact
 * Manages gamification, badges, and leaderboards
 */

import React, { createContext, useReducer, useCallback } from 'react';

export const ImpactContext = createContext();

// Action types
const ACTIONS = {
  SET_USER_STATS: 'SET_USER_STATS',
  ADD_ORDER: 'ADD_ORDER',
  SET_GLOBAL_STATS: 'SET_GLOBAL_STATS',
  UPDATE_BADGES: 'UPDATE_BADGES',
  SET_LEADERBOARD: 'SET_LEADERBOARD',
  INCREMENT_MEALS: 'INCREMENT_MEALS',
  INCREMENT_CO2: 'INCREMENT_CO2',
  ERROR: 'ERROR'
};

// Initial state
const initialState = {
  userStats: {
    mealsSaved: 0,
    co2Prevented: 0, // in kg
    costSaved: 0,    // in dollars
    ordersCount: 0,
    streakDays: 0,
    totalPoints: 0
  },
  globalStats: {
    totalMealsSaved: 0,
    totalCO2Prevented: 0,
    totalUsers: 0,
    totalRestaurants: 0
  },
  badges: [],
  leaderboard: [],
  error: null,
  loading: false
};

// Reducer function
const impactReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_USER_STATS:
      return {
        ...state,
        userStats: {
          ...state.userStats,
          ...action.payload
        },
        error: null
      };
    
    case ACTIONS.ADD_ORDER:
      return {
        ...state,
        userStats: {
          ...state.userStats,
          mealsSaved: state.userStats.mealsSaved + (action.payload.meals || 1),
          co2Prevented: Number((state.userStats.co2Prevented + (action.payload.co2 || 0)).toFixed(2)),
          costSaved: Number((state.userStats.costSaved + (action.payload.savings || 0)).toFixed(2)),
          ordersCount: state.userStats.ordersCount + 1,
          totalPoints: state.userStats.totalPoints + (action.payload.points || 100)
        },
        error: null
      };
    
    case ACTIONS.SET_GLOBAL_STATS:
      return {
        ...state,
        globalStats: action.payload,
        error: null
      };
    
    case ACTIONS.UPDATE_BADGES:
      return {
        ...state,
        badges: action.payload,
        error: null
      };
    
    case ACTIONS.SET_LEADERBOARD:
      return {
        ...state,
        leaderboard: action.payload,
        error: null
      };
    
    case ACTIONS.ERROR:
      return {
        ...state,
        error: action.payload
      };
    
    default:
      return state;
  }
};

// Badge definitions
const BADGES = {
  FIRST_ORDER: {
    id: 'first_order',
    name: 'First Step',
    description: 'Completed your first order',
    points: 50
  },
  MEALS_10: {
    id: 'meals_10',
    name: 'Food Saver',
    description: 'Saved 10 meals',
    points: 100,
    requirement: stats => stats.mealsSaved >= 10
  },
  MEALS_50: {
    id: 'meals_50',
    name: 'Super Saver',
    description: 'Saved 50 meals',
    points: 300,
    requirement: stats => stats.mealsSaved >= 50
  },
  MEALS_200: {
    id: 'meals_200',
    name: '👑 Waste Warrior',
    description: 'Saved 200 meals',
    points: 1000,
    requirement: stats => stats.mealsSaved >= 200
  },
  CO2_100: {
    id: 'co2_100',
    name: 'Earth Friend',
    description: 'Prevented 100kg CO2',
    points: 200,
    requirement: stats => stats.co2Prevented >= 100
  },
  SAVES_10: {
    id: 'saves_10',
    name: 'Lover of Deals',
    description: '10 food items saved to favorites',
    points: 150
  },
  STREAK_7: {
    id: 'streak_7',
    name: '7-Day Streak',
    description: 'Ordered 7 days in a row',
    points: 250,
    requirement: stats => stats.streakDays >= 7
  },
  REFERRED: {
    id: 'referred',
    name: 'Sharing is Caring',
    description: 'Referred 5 friends',
    points: 200
  }
};

/**
 * Provider component
 */
export const ImpactProvider = ({ children }) => {
  const [state, dispatch] = useReducer(impactReducer, initialState);

  /**
   * Record a new order and update impact metrics
   */
  const addOrder = useCallback((orderData) => {
    try {
      // orderData should contain: meals, co2, savings, points
      dispatch({
        type: ACTIONS.ADD_ORDER,
        payload: orderData
      });

      // Check for badge unlocks
      updateBadgesIfEarned();
    } catch (error) {
      dispatch({
        type: ACTIONS.ERROR,
        payload: error.message
      });
    }
  }, []);

  /**
   * Update user stats
   */
  const setUserStats = useCallback((stats) => {
    dispatch({
      type: ACTIONS.SET_USER_STATS,
      payload: stats
    });
  }, []);

  /**
   * Update global platform stats
   */
  const setGlobalStats = useCallback((stats) => {
    dispatch({
      type: ACTIONS.SET_GLOBAL_STATS,
      payload: stats
    });
  }, []);

  /**
   * Check and unlock badges
   */
  const updateBadgesIfEarned = useCallback(() => {
    const newBadges = [];
    
    Object.values(BADGES).forEach(badge => {
      if (badge.requirement && badge.requirement(state.userStats)) {
        const hasAlready = state.badges.some(b => b.id === badge.id);
        if (!hasAlready) {
          newBadges.push(badge);
        }
      }
    });

    if (newBadges.length > 0) {
      dispatch({
        type: ACTIONS.UPDATE_BADGES,
        payload: [...state.badges, ...newBadges]
      });
    }
  }, [state.userStats, state.badges]);

  /**
   * Set leaderboard data
   */
  const setLeaderboard = useCallback((data) => {
    dispatch({
      type: ACTIONS.SET_LEADERBOARD,
      payload: data
    });
  }, []);

  /**
   * Get percentage to next milestone
   */
  const getMilestoneProgress = useCallback((metric) => {
    const milestones = {
      meals: [10, 50, 100, 200, 500],
      co2: [10, 50, 100, 250, 500],
      orders: [5, 10, 25, 50, 100]
    };

    const current = state.userStats[`${metric}Saved`] || state.userStats[`${metric}Count`];
    const targets = milestones[metric] || [];
    
    const nextMilestone = targets.find(t => t > current);
    if (!nextMilestone) return { progress: 100, target: current, current };

    const progress = Math.round((current / nextMilestone) * 100);
    return { progress: Math.min(100, progress), target: nextMilestone, current };
  }, [state.userStats]);

  /**
   * Get stats as formatted strings
   */
  const getFormattedStats = useCallback(() => {
    return {
      meals: `${state.userStats.mealsSaved} meals saved`,
      co2: `${state.userStats.co2Prevented}kg CO₂ prevented`,
      cost: `$${state.userStats.costSaved.toFixed(2)} saved`,
      orders: `${state.userStats.ordersCount} orders`,
      points: `${state.userStats.totalPoints} points`
    };
  }, [state.userStats]);

  const value = {
    // State
    userStats: state.userStats,
    globalStats: state.globalStats,
    badges: state.badges,
    leaderboard: state.leaderboard,
    error: state.error,

    // Actions
    addOrder,
    setUserStats,
    setGlobalStats,
    setLeaderboard,
    updateBadgesIfEarned,

    // Utilities
    getMilestoneProgress,
    getFormattedStats,
    BADGES
  };

  return (
    <ImpactContext.Provider value={value}>
      {children}
    </ImpactContext.Provider>
  );
};

/**
 * Custom hook to use Impact Context
 */
export const useImpact = () => {
  const context = React.useContext(ImpactContext);
  if (!context) {
    throw new Error('useImpact must be used within ImpactProvider');
  }
  return context;
};

export default ImpactContext;
