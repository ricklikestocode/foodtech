import React from 'react';

/**
 * SectionHeader component for consistent section styling
 * Used throughout the app for section titles and actions
 */
const SectionHeader = ({
  title,
  subtitle = null,
  action = null,
  icon = null
}) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        {icon && <span className="text-2xl">{icon}</span>}
        <div>
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="text-green-600 font-semibold text-sm hover:text-green-700 transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

export default SectionHeader;
