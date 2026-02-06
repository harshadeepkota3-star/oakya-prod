
import React from 'react';

const LoadingSpinner: React.FC = () => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white z-50">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <img src="https://picsum.photos/40/40" alt="Logo" className="w-8 h-8 rounded-full" />
        </div>
      </div>
      <p className="mt-4 text-indigo-600 font-medium animate-pulse">Loading Oakya Experience...</p>
    </div>
  );
};

export default LoadingSpinner;
