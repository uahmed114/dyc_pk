
import React from 'react';
import { Link } from 'react-router-dom';
import { getIcon } from '@/utils/practice-area-icons';
import { getCommonIssues } from '@/data/common-legal-issues';
import { PracticeArea } from '@/services/practiceAreas/practiceAreasService';

interface PracticeAreaCardProps {
  area: PracticeArea;
}

export const PracticeAreaCard: React.FC<PracticeAreaCardProps> = ({ area }) => {
  const IconComponent = getIcon(area.name);
  const issues = getCommonIssues(area.name);
  
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden border hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start mb-4">
          <div className="bg-brand-100 p-3 rounded-full mr-4">
            <IconComponent className="h-6 w-6 text-brand-600" />
          </div>
          <div>
            <h3 className="font-bold text-xl">{area.name}</h3>
          </div>
        </div>
        
        <p className="text-gray-600 mb-4">
          {area.description}
        </p>
        
        <div className="mb-4">
          <h4 className="font-semibold text-sm mb-2">Common Issues:</h4>
          <ul className="text-sm text-gray-600 space-y-1">
            {issues.slice(0, 4).map((issue) => (
              <li key={issue} className="flex items-center">
                <span className="w-1.5 h-1.5 bg-brand-600 rounded-full mr-2"></span>
                {issue}
              </li>
            ))}
          </ul>
        </div>
        
        <Link 
          to={`/practice-areas/${area.slug}`}
          className="text-brand-600 hover:text-brand-800 font-medium text-sm"
        >
          Find {area.name} attorneys →
        </Link>
      </div>
    </div>
  );
};
