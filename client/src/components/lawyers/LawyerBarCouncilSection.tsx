import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Scale } from 'lucide-react';

interface LawyerBarCouncilSectionProps {
  barCouncil: string;
}

const LawyerBarCouncilSection: React.FC<LawyerBarCouncilSectionProps> = ({ barCouncil }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Scale className="h-5 w-5" />
          Bar Council
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-muted-foreground">{barCouncil}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerBarCouncilSection;