import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface PracticeAreaStat {
  name: string;
  count: number;
  source: 'lawyers_table' | 'practice_areas_table';
}

export const PracticeAreasAdminPanel = () => {
  const [practiceAreas, setPracticeAreas] = useState<PracticeAreaStat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');

  useEffect(() => {
    loadPracticeAreasStats();
  }, []);

  const loadPracticeAreasStats = async () => {
    setIsLoading(true);
    try {
      // Get practice areas from existing practice_areas table
      const { data: standardAreas, error: standardError } = await supabase
        .from('practice_areas')
        .select('name');

      if (standardError) throw standardError;

      // Extract practice areas from lawyers table
      const { data: lawyers, error: lawyersError } = await supabase
        .from('lawyers')
        .select(`
          practice_areas_1, practice_areas_2, practice_areas_3, practice_areas_4, 
          practice_areas_5, practice_areas_6, practice_areas_7, practice_areas_8, 
          practice_areas_9, practice_areas_10, practice_areas_11, specialization
        `);

      if (lawyersError) throw lawyersError;

      // Count practice areas from lawyers table
      const practiceAreaCounts: { [key: string]: number } = {};

      lawyers?.forEach(lawyer => {
        [
          lawyer.practice_areas_1, lawyer.practice_areas_2, lawyer.practice_areas_3,
          lawyer.practice_areas_4, lawyer.practice_areas_5, lawyer.practice_areas_6,
          lawyer.practice_areas_7, lawyer.practice_areas_8, lawyer.practice_areas_9,
          lawyer.practice_areas_10, lawyer.practice_areas_11, lawyer.specialization
        ].forEach(area => {
          if (area && area.trim()) {
            const cleanArea = area.trim();
            practiceAreaCounts[cleanArea] = (practiceAreaCounts[cleanArea] || 0) + 1;
          }
        });
      });

      // Convert to array and sort by count
      const extractedAreas: PracticeAreaStat[] = Object.entries(practiceAreaCounts)
        .map(([name, count]) => ({
          name,
          count,
          source: 'lawyers_table' as const
        }))
        .sort((a, b) => b.count - a.count);

      // Add standard areas
      const standardAreasStats: PracticeAreaStat[] = (standardAreas || []).map(area => ({
        name: area.name,
        count: 0, // Would need to count from lawyer_practice_areas table
        source: 'practice_areas_table' as const
      }));

      setPracticeAreas([...extractedAreas, ...standardAreasStats]);
    } catch (error) {
      console.error('Error loading practice areas stats:', error);
      toast.error('Failed to load practice areas statistics');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddPracticeArea = async () => {
    if (!newAreaName.trim()) {
      toast.error('Please enter a practice area name');
      return;
    }

    try {
      const { error } = await supabase
        .from('practice_areas')
        .insert([{
          name: newAreaName.trim(),
          slug: newAreaName.trim().toLowerCase().replace(/\s+/g, '-'),
          description: `${newAreaName.trim()} legal services`
        }]);

      if (error) throw error;

      toast.success('Practice area added successfully');
      setNewAreaName('');
      await loadPracticeAreasStats();
    } catch (error) {
      console.error('Error adding practice area:', error);
      toast.error('Failed to add practice area');
    }
  };

  const handleStandardizePracticeAreas = async () => {
    setIsLoading(true);
    try {
      toast.info('Starting practice area extraction and standardization...');
      
      // Import the service dynamically
      const { bioPracticeAreasService } = await import('@/services/lawyers/bioPracticeAreasService');
      
      const result = await bioPracticeAreasService.standardizePracticeAreas();
      
      if (result.success) {
        toast.success(
          `Standardization complete! Extracted ${result.extractedCount} areas, ` +
          `created ${result.standardizedCount} new areas, ` +
          `and made ${result.connectionsCreated} connections.`
        );
        await loadPracticeAreasStats();
      } else {
        toast.error(`Standardization failed: ${result.error}`);
      }
    } catch (error) {
      console.error('Standardization error:', error);
      toast.error('Standardization failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Practice Areas Statistics</CardTitle>
          <CardDescription>Overview of practice areas across the platform</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {practiceAreas.filter(a => a.source === 'lawyers_table').length}
              </p>
              <p className="text-sm text-muted-foreground">Extracted Areas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {practiceAreas.filter(a => a.source === 'practice_areas_table').length}
              </p>
              <p className="text-sm text-muted-foreground">Standard Areas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {practiceAreas.reduce((sum, area) => sum + area.count, 0)}
              </p>
              <p className="text-sm text-muted-foreground">Total Assignments</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">
                {Math.max(...practiceAreas.map(a => a.count), 0)}
              </p>
              <p className="text-sm text-muted-foreground">Most Popular</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add New Practice Area */}
      <Card>
        <CardHeader>
          <CardTitle>Add New Practice Area</CardTitle>
          <CardDescription>Add a new standardized practice area</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <Label htmlFor="newAreaName">Practice Area Name</Label>
              <Input
                id="newAreaName"
                value={newAreaName}
                onChange={(e) => setNewAreaName(e.target.value)}
                placeholder="e.g., Personal Injury, Family Law"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleAddPracticeArea} disabled={!newAreaName.trim()}>
                Add Area
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Management Tools */}
      <Card>
        <CardHeader>
          <CardTitle>Practice Area Management</CardTitle>
          <CardDescription>Tools for managing and standardizing practice areas</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button 
              onClick={handleStandardizePracticeAreas} 
              variant="outline"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : 'Extract & Connect Practice Areas'}
            </Button>
            <Button onClick={loadPracticeAreasStats} disabled={isLoading}>
              {isLoading ? 'Refreshing...' : 'Refresh Stats'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Practice Areas Table */}
      <Card>
        <CardHeader>
          <CardTitle>Practice Areas Overview</CardTitle>
          <CardDescription>All practice areas and their usage statistics</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Practice Area</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Lawyer Count</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {practiceAreas.slice(0, 20).map((area, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{area.name}</TableCell>
                  <TableCell>
                    <Badge variant={area.source === 'practice_areas_table' ? 'default' : 'secondary'}>
                      {area.source === 'practice_areas_table' ? 'Standard' : 'Extracted'}
                    </Badge>
                  </TableCell>
                  <TableCell>{area.count}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default PracticeAreasAdminPanel;