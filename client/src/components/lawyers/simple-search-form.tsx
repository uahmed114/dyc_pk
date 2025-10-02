import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, MapPin } from 'lucide-react';

interface SimpleSearchFormProps {
  onSubmit: (data: { searchTerm: string; locationTerm: string }) => void;
  initialSearchTerm?: string;
  initialLocationTerm?: string;
}

export const SimpleSearchForm = ({
  onSubmit,
  initialSearchTerm = '',
  initialLocationTerm = ''
}: SimpleSearchFormProps) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [locationTerm, setLocationTerm] = useState(initialLocationTerm);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ searchTerm, locationTerm });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card p-4 rounded-lg shadow-sm border flex flex-col md:flex-row gap-4">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          className="pl-10 h-12"
          placeholder="Search lawyers by name or practice area"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="flex-1 relative">
        <MapPin className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          className="pl-10 h-12"
          placeholder="City, State"
          value={locationTerm}
          onChange={(e) => setLocationTerm(e.target.value)}
        />
      </div>
      
      <Button type="submit" className="h-12 px-8">
        Search
      </Button>
    </form>
  );
};