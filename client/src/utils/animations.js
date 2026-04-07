// Reusable animation utilities
export const pageTransitionStyles = {
  fadeInUp: 'animate-[fadeIn_0.5s_ease-out]',
  slideInLeft: 'animate-[slideIn_0.3s_ease-out]',
  slideUp: 'animate-[slideUp_0.3s_ease-out]',
};

export const buttonAnimations = {
  pressable: 'active:scale-95 transition-transform duration-200',
  hover: 'hover:shadow-lg transition-shadow duration-300',
  smooth: 'transition-all duration-300 ease-out',
};

export const cardAnimations = {
  hover: 'hover:shadow-md hover:-translate-y-1 transition-all duration-300',
  interactive: 'hover:scale-105 transition-transform duration-300',
};

// Function to detect if device prefers motion
export const prefersReducedMotion = () => {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// Wrapper function for conditional animations
export const getAnimation = (animation, fallback = '') => {
  return prefersReducedMotion() ? fallback : animation;
};
