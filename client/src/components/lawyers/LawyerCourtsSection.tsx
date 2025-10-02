import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building } from 'lucide-react';

interface LawyerCourtsSectionProps {
  courts: string;
}

const LawyerCourtsSection: React.FC<LawyerCourtsSectionProps> = ({ courts }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Practice Courts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-muted-foreground">{courts}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerCourtsSection;