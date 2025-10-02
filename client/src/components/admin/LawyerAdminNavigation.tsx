import React from 'react';
import { useAuth } from '@/contexts/auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Settings, 
  TestTube, 
  Activity, 
  Database, 
  Bug, 
  ExternalLink,
  Shield
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface LawyerAdminNavigationProps {
  className?: string;
}

export const LawyerAdminNavigation: React.FC<LawyerAdminNavigationProps> = ({ className }) => {
  const { isAdmin } = useAuth();
  const [isAdminUser, setIsAdminUser] = React.useState(false);

  React.useEffect(() => {
    const checkAdmin = async () => {
      const adminStatus = await isAdmin();
      setIsAdminUser(adminStatus);
    };
    checkAdmin();
  }, [isAdmin]);

  if (!isAdminUser) {
    return null;
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-orange-500" />
            <CardTitle className="text-lg">Admin Tools</CardTitle>
          </div>
          <Badge variant="outline" className="text-orange-600 border-orange-200">
            Admin Access
          </Badge>
        </div>
        <CardDescription>
          Administrative tools and testing features for the lawyer portal
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" size="sm" asChild className="h-auto p-3">
            <Link to="/lawyer-dashboard/admin/feature-status" className="flex flex-col items-center space-y-1">
              <Activity className="h-4 w-4" />
              <span className="text-xs">Feature Status</span>
            </Link>
          </Button>
          
          <Button variant="outline" size="sm" asChild className="h-auto p-3">
            <Link to="/lawyer-dashboard/admin/test-cases" className="flex flex-col items-center space-y-1">
              <TestTube className="h-4 w-4" />
              <span className="text-xs">Test Cases</span>
            </Link>
          </Button>
          
          <Button variant="outline" size="sm" asChild className="h-auto p-3">
            <Link to="/lawyer-dashboard/admin/test-appointments" className="flex flex-col items-center space-y-1">
              <TestTube className="h-4 w-4" />
              <span className="text-xs">Test Appts</span>
            </Link>
          </Button>
          
          <Button variant="outline" size="sm" asChild className="h-auto p-3">
            <Link to="/lawyer-dashboard/admin/platform-health" className="flex flex-col items-center space-y-1">
              <Database className="h-4 w-4" />
              <span className="text-xs">Platform Health</span>
            </Link>
          </Button>
        </div>
        
        <div className="border-t pt-3">
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/admin-dashboard" className="flex items-center space-x-1">
                <ExternalLink className="h-3 w-3" />
                <span className="text-xs">Main Admin</span>
              </Link>
            </Button>
            
            <Button variant="ghost" size="sm" asChild>
              <Link to="/lawyer-dashboard/admin/debug" className="flex items-center space-x-1">
                <Bug className="h-3 w-3" />
                <span className="text-xs">Debug Panel</span>
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};