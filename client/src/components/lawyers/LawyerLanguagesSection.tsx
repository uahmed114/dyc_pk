import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Languages } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface LawyerLanguagesSectionProps {
  languages: string;
}

const LawyerLanguagesSection: React.FC<LawyerLanguagesSectionProps> = ({ languages }) => {
  // Split languages by common separators
  const languageList = languages.split(/[,\s]+/).filter(lang => lang.trim());

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Languages className="h-5 w-5" />
          Languages
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {languageList.map((language, index) => (
            <Badge key={index} variant="secondary">
              {language.trim()}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default LawyerLanguagesSection;