import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

interface LawyerExperienceTableSectionProps {
  experience: string;
}

const LawyerExperienceTableSection: React.FC<LawyerExperienceTableSectionProps> = ({ experience }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="h-5 w-5" />
          Experience
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-muted-foreground">{experience}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerExperienceTableSection;