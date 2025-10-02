import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap } from 'lucide-react';

interface LawyerEducationTableSectionProps {
  education: string;
}

const LawyerEducationTableSection: React.FC<LawyerEducationTableSectionProps> = ({ education }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Education
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <p className="text-muted-foreground">{education}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerEducationTableSection;