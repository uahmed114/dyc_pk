
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Briefcase, 
  FileSearch, 
  Settings, 
  BarChart3, 
  Shield,
  Camera,
  Monitor
} from 'lucide-react';

const AdminQuickActions = () => {
  const actions = [
    {
      title: 'User Management',
      description: 'View and manage user accounts',
      icon: Users,
      href: '/admin/users',
      color: 'text-blue-600'
    },
    {
      title: 'Bio Extraction',
      description: 'Manage data extraction tasks',
      icon: FileSearch,
      href: '/bio-data-extraction',
      color: 'text-purple-600'
    },
    {
      title: 'Test Photos',
      description: 'Test photo extraction system',
      icon: Camera,
      href: '/test-photo-extraction',
      color: 'text-pink-600'
    },
    {
      title: 'Ads Management',
      description: 'Manage website advertisements',
      icon: Monitor,
      href: '/admin/ads',
      color: 'text-green-600'
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map((action) => (
            <Link key={action.href} to={action.href}>
              <Button 
                variant="outline" 
                className="w-full h-auto p-4 flex flex-col items-start space-y-2 hover:bg-gray-50"
              >
                <div className="flex items-center space-x-2">
                  <action.icon className={`h-5 w-5 ${action.color}`} />
                  <span className="font-medium">{action.title}</span>
                </div>
                <p className="text-xs text-gray-600 text-left">{action.description}</p>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminQuickActions;
