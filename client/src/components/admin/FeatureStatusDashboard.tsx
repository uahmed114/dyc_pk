import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Wrench, 
  Database,
  Users,
  Calendar,
  MessageSquare,
  FileText,
  CreditCard,
  Shield,
  Settings
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface FeatureStatus {
  name: string;
  status: 'working' | 'partial' | 'broken' | 'needs_attention' | 'disabled';
  description: string;
  icon: React.ReactNode;
  testPath?: string;
  notes?: string;
}

const featureStatuses: FeatureStatus[] = [
  {
    name: 'User Authentication',
    status: 'working',
    description: 'Login, signup, and profile management',
    icon: <Shield className="h-4 w-4" />,
    notes: 'Email verification fixed recently'
  },
  {
    name: 'Lawyer Dashboard',
    status: 'working',
    description: 'Main dashboard with stats and overview',
    icon: <Users className="h-4 w-4" />,
    testPath: '/lawyer-dashboard'
  },
  {
    name: 'Case Management',
    status: 'partial',
    description: 'Create and manage legal cases',
    icon: <FileText className="h-4 w-4" />,
    testPath: '/lawyer-dashboard/admin/test-cases',
    notes: 'Basic CRUD working, need advanced features'
  },
  {
    name: 'Appointment System',
    status: 'partial',
    description: 'Schedule and manage appointments',
    icon: <Calendar className="h-4 w-4" />,
    testPath: '/lawyer-dashboard/admin/test-appointments',
    notes: 'Basic scheduling works, need video integration'
  },
  {
    name: 'Messaging System',
    status: 'needs_attention',
    description: 'Client-lawyer communication',
    icon: <MessageSquare className="h-4 w-4" />,
    notes: 'Backend exists, frontend needs work'
  },
  {
    name: 'Payment Processing',
    status: 'broken',
    description: 'Handle payments and billing',
    icon: <CreditCard className="h-4 w-4" />,
    notes: 'Stripe integration needed'
  },
  {
    name: 'Database Operations',
    status: 'working',
    description: 'Supabase connection and queries',
    icon: <Database className="h-4 w-4" />,
    testPath: '/lawyer-dashboard/admin/platform-health'
  },
  {
    name: 'Admin Tools',
    status: 'working',
    description: 'Administrative functions and bulk operations',
    icon: <Settings className="h-4 w-4" />,
    testPath: '/admin-dashboard'
  }
];

const getStatusInfo = (status: FeatureStatus['status']) => {
  switch (status) {
    case 'working':
      return {
        icon: <CheckCircle className="h-4 w-4 text-green-600" />,
        color: 'bg-green-100 text-green-800 border-green-200',
        label: 'Working'
      };
    case 'partial':
      return {
        icon: <AlertTriangle className="h-4 w-4 text-yellow-600" />,
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        label: 'Partial'
      };
    case 'broken':
      return {
        icon: <XCircle className="h-4 w-4 text-red-600" />,
        color: 'bg-red-100 text-red-800 border-red-200',
        label: 'Broken'
      };
    case 'needs_attention':
      return {
        icon: <Wrench className="h-4 w-4 text-orange-600" />,
        color: 'bg-orange-100 text-orange-800 border-orange-200',
        label: 'Needs Work'
      };
    case 'disabled':
      return {
        icon: <XCircle className="h-4 w-4 text-gray-600" />,
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        label: 'Disabled'
      };
  }
};

export const FeatureStatusDashboard: React.FC = () => {
  const workingCount = featureStatuses.filter(f => f.status === 'working').length;
  const totalCount = featureStatuses.length;
  const completionPercentage = Math.round((workingCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Feature Status Dashboard</h1>
          <p className="text-muted-foreground">Overview of all platform features and their current status</p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/lawyer-dashboard">← Back to Dashboard</Link>
        </Button>
      </div>

      {/* Overall Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Health Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Overall Completion</span>
              <span className="text-2xl font-bold">{completionPercentage}%</span>
            </div>
            <Progress value={completionPercentage} className="w-full" />
            <div className="grid grid-cols-4 gap-4 text-center text-sm">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {featureStatuses.filter(f => f.status === 'working').length}
                </div>
                <div className="text-muted-foreground">Working</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-yellow-600">
                  {featureStatuses.filter(f => f.status === 'partial').length}
                </div>
                <div className="text-muted-foreground">Partial</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {featureStatuses.filter(f => f.status === 'needs_attention').length}
                </div>
                <div className="text-muted-foreground">Needs Work</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {featureStatuses.filter(f => f.status === 'broken').length}
                </div>
                <div className="text-muted-foreground">Broken</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature List */}
      <div className="grid gap-4">
        {featureStatuses.map((feature, index) => {
          const statusInfo = getStatusInfo(feature.status);
          return (
            <Card key={index}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-muted rounded-lg">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold">{feature.name}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                      {feature.notes && (
                        <p className="text-xs text-muted-foreground mt-1">📝 {feature.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge variant="outline" className={statusInfo.color}>
                      <div className="flex items-center space-x-1">
                        {statusInfo.icon}
                        <span>{statusInfo.label}</span>
                      </div>
                    </Badge>
                    {feature.testPath && (
                      <Button variant="outline" size="sm" asChild>
                        <Link to={feature.testPath}>Test</Link>
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};