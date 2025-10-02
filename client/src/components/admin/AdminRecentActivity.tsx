
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, User, FileText, Shield } from 'lucide-react';

const AdminRecentActivity = () => {
  // This would typically come from API calls
  const activities = [
    {
      id: 1,
      type: 'user_signup',
      description: 'New user registered',
      details: 'john.doe@example.com',
      timestamp: '2 minutes ago',
      icon: User,
      color: 'blue'
    },
    {
      id: 2,
      type: 'bio_extraction',
      description: 'Bio extraction completed',
      details: 'Sarah Johnson - LinkedIn',
      timestamp: '15 minutes ago',
      icon: FileText,
      color: 'green'
    },
    {
      id: 3,
      type: 'security_alert',
      description: 'Failed login attempts detected',
      details: 'IP: 192.168.1.100',
      timestamp: '1 hour ago',
      icon: Shield,
      color: 'red'
    },
    {
      id: 4,
      type: 'lawyer_approval',
      description: 'Lawyer profile approved',
      details: 'Michael Chen - Corporate Law',
      timestamp: '2 hours ago',
      icon: User,
      color: 'purple'
    }
  ];

  const getActivityColor = (color: string) => {
    const colors = {
      blue: 'text-blue-600 bg-blue-100',
      green: 'text-green-600 bg-green-100',
      red: 'text-red-600 bg-red-100',
      purple: 'text-purple-600 bg-purple-100'
    };
    return colors[color as keyof typeof colors] || 'text-gray-600 bg-gray-100';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3">
              <div className={`p-2 rounded-full ${getActivityColor(activity.color)}`}>
                <activity.icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">
                  {activity.description}
                </p>
                <p className="text-sm text-gray-600">{activity.details}</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Clock className="h-3 w-3 text-gray-400" />
                  <span className="text-xs text-gray-400">{activity.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminRecentActivity;
