import React, { useState, useEffect } from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { AdminRouteGuard } from '@/components/security/AdminRouteGuard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { CaseService } from '@/services/platform/caseService';
import { Case } from '@/types/lawyer-client-platform';
import { supabase } from '@/integrations/supabase/client';
import { 
  FileText, 
  Plus, 
  Trash2, 
  RefreshCw, 
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';

const LawyerAdminTestCases = () => {
  const { toast } = useToast();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadCases = async () => {
    try {
      setLoading(true);
      const casesData = await CaseService.getLawyerCases();
      setCases(casesData);
    } catch (error) {
      console.error('Error loading cases:', error);
      toast({
        title: "Error",
        description: "Failed to load cases.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  const createTestCase = async () => {
    try {
      setCreating(true);
      const testCases = [
        {
          title: 'Personal Injury Consultation',
          description: 'Client involved in motor vehicle accident, seeking compensation for medical expenses and lost wages.',
          status: 'open' as const,
          priority: 'high' as const,
          case_type: 'personal_injury',
          case_fee: 2500.00,
          retainer_amount: 500.00
        },
        {
          title: 'Business Contract Review',
          description: 'Small business needs review of vendor contract terms and liability clauses.',
          status: 'in_progress' as const,
          priority: 'medium' as const,
          case_type: 'business_law',
          case_fee: 1200.00,
          retainer_amount: 300.00
        },
        {
          title: 'Divorce Settlement',
          description: 'Amicable divorce proceeding, need assistance with asset division and custody arrangement.',
          status: 'closed' as const,
          priority: 'low' as const,
          case_type: 'family_law',
          case_fee: 3500.00,
          retainer_amount: 1000.00
        }
      ];

      const randomCase = testCases[Math.floor(Math.random() * testCases.length)];
      
      await CaseService.createCase({
        ...randomCase,
        title: `${randomCase.title} - ${new Date().toLocaleDateString()}`,
        lawyer_id: 'test-lawyer-id' // Using placeholder for testing
      });

      toast({
        title: "Test Case Created",
        description: `Created: ${randomCase.title}`,
      });

      loadCases();
    } catch (error) {
      console.error('Error creating test case:', error);
      toast({
        title: "Error",
        description: "Failed to create test case.",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const deleteCase = async (caseId: string) => {
    try {
      // Since deleteCase doesn't exist, we'll use a direct Supabase call for testing
      const { error } = await supabase.from('cases').delete().eq('id', caseId);
      if (error) throw error;
      
      toast({
        title: "Case Deleted",
        description: "Test case has been removed.",
      });
      loadCases();
    } catch (error) {
      console.error('Error deleting case:', error);
      toast({
        title: "Error",
        description: "Failed to delete case.",
        variant: "destructive",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertTriangle className="h-4 w-4 text-blue-600" />;
      case 'in_progress':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'closed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      default:
        return <FileText className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <AdminRouteGuard>
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold">Case Management Testing</h1>
                <p className="text-muted-foreground">Test case creation, management, and workflows</p>
              </div>
              <Button variant="outline" asChild>
                <Link to="/lawyer-dashboard">← Back to Dashboard</Link>
              </Button>
            </div>

            {/* Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Test Actions</CardTitle>
                <CardDescription>Create and manage test cases for development</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex space-x-2">
                  <Button onClick={createTestCase} disabled={creating}>
                    <Plus className="h-4 w-4 mr-2" />
                    {creating ? 'Creating...' : 'Create Random Test Case'}
                  </Button>
                  <Button variant="outline" onClick={loadCases} disabled={loading}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Refresh Cases
                  </Button>
                  <Button variant="outline" asChild>
                    <Link to="/lawyer-dashboard/admin/feature-status">
                      View Feature Status
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Cases List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Current Cases ({cases.length})</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                    Loading cases...
                  </div>
                ) : cases.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No cases found</h3>
                    <p className="mt-1 text-sm text-gray-500">Create a test case to get started.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {cases.map((caseItem) => (
                      <div key={caseItem.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50">
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center space-x-2">
                            {getStatusIcon(caseItem.status)}
                            <h4 className="font-medium">{caseItem.title}</h4>
                            <Badge className={getStatusColor(caseItem.status)}>
                              {caseItem.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getPriorityColor(caseItem.priority)}>
                              {caseItem.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{caseItem.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                            <span>Created: {new Date(caseItem.created_at).toLocaleDateString()}</span>
                            {caseItem.case_type && (
                              <Badge variant="outline" className="text-xs">{caseItem.case_type}</Badge>
                            )}
                            {caseItem.case_fee && (
                              <span>Fee: ${caseItem.case_fee.toFixed(2)}</span>
                            )}
                          </div>
                        </div>
                        <div className="ml-4 flex space-x-2">
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => deleteCase(caseItem.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </AdminRouteGuard>
  );
};

export default LawyerAdminTestCases;