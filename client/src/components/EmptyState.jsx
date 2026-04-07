import React from 'react';

/**
 * EmptyState component for various empty scenarios
 * Reusable UI for when no data is available
 */
const EmptyState = ({
  icon = '📭',
  title = 'Nothing here',
  description = 'Try adjusting your filters',
  action = null,
  fullHeight = false
}) => {
  return (
    <div className={`flex flex-col items-center justify-center ${fullHeight ? 'min-h-screen' : 'py-20'} px-4`}>
      <div className="text-6xl mb-4">{icon}</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2 text-center">{title}</h2>
      <p className="text-gray-500 text-center mb-6 max-w-xs">{description}</p>
      {action && (
        <button className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors">
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
