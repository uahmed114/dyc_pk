
import React from 'react';

export const LoadingState = () => (
  <div className="grid grid-cols-1 gap-6">
    {[1, 2, 3].map((i) => (
      <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-lg"></div>
    ))}
  </div>
);
