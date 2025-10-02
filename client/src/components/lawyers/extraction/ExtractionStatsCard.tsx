
import React from 'react';

interface ExtractionStatsCardProps {
  results: any[];
}

export const ExtractionStatsCard: React.FC<ExtractionStatsCardProps> = ({ results }) => {
  const totalAttempts = results.length;
  const successful = results.filter(r => r.success).length;
  const skipped = results.filter(r => r.skipped).length;
  const failed = results.filter(r => !r.success && !r.skipped).length;
  const successRate = totalAttempts > 0 ? (successful / totalAttempts * 100).toFixed(1) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 p-4 bg-blue-50 rounded-lg">
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-900">{totalAttempts}</div>
        <div className="text-sm text-blue-700">Total Attempts</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-green-700">{successful}</div>
        <div className="text-sm text-green-600">Successful</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-orange-700">{skipped}</div>
        <div className="text-sm text-orange-600">Skipped</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-red-700">{failed}</div>
        <div className="text-sm text-red-600">Failed</div>
      </div>
      <div className="text-center">
        <div className="text-2xl font-bold text-blue-700">{successRate}%</div>
        <div className="text-sm text-blue-600">Success Rate</div>
      </div>
    </div>
  );
};
