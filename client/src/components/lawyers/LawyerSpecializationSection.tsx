import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target } from 'lucide-react';

interface LawyerSpecializationSectionProps {
  specialization: string;
}

const LawyerSpecializationSection: React.FC<LawyerSpecializationSectionProps> = ({ specialization }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Specialization
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-muted-foreground">{specialization}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerSpecializationSection;