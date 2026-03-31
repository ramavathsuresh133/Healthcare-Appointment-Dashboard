import React from 'react';
import { Loader } from 'lucide-react';

export const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex justify-center items-center">
      <Loader className={`${sizes[size]} animate-spin text-primary`} />
    </div>
  );
};

export const SkeletonLoader = ({ count = 1, className = '' }) => {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`bg-gray-200 rounded-lg animate-pulse h-10 ${className}`}
        />
      ))}
    </div>
  );
};

export const PageLoader = () => {
  return (
    <div className="flex justify-center items-center h-screen">
      <LoadingSpinner size="lg" />
    </div>
  );
};
