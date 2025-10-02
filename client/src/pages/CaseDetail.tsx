import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowLeft, 
  MessageSquare, 
  CalendarDays, 
  FileText, 
  DollarSign,
  User,
  Phone,
  Mail,
  Clock,
  MapPin,
  Edit,
  Save,
  AlertTriangle
} from 'lucide-react';
import { LawyerCaseService } from '@/services/platform/lawyerCaseService';
import { ConversationService } from '@/services/platform/conversationService';
import { Case } from '@/types/lawyer-client-platform';
import { useToast } from '@/hooks/use-toast';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { CreateAppointmentDialog } from '@/components/lawyer/CreateAppointmentDialog';

const CaseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isLawyer } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [case_, setCase] = useState<Case | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    status: '',
    priority: '',
    case_notes: ''
  });

  useEffect(() => {
    if (id && user) {
      loadCaseData();
    }
  }, [id, user]);

  const loadCaseData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const caseData = await LawyerCaseService.getCaseWithClientInfo(id);
      
      if (!caseData) {
        toast({
          title: "Case not found",
          description: "The requested case was not found or you don't have access to it.",
          variant: "destructive",
        });
        navigate('/lawyer-dashboard');
        return;
      }
      
      setCase(caseData);
      setEditForm({
        title: caseData.title || '',
        description: caseData.description || '',
        status: caseData.status || 'open',
        priority: caseData.priority || 'medium',
        case_notes: caseData.case_notes || ''
      });
      
    } catch (error) {
      console.error('Error loading case data:', error);
      toast({
        title: "Error loading case",
        description: "Failed to load case details. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!case_ || !id) return;
    
    try {
      await LawyerCaseService.updateCase(id, {
        title: editForm.title,
        description: editForm.description,
        // Note: status and priority updates would need additional database fields
      });
      
      setCase({
        ...case_,
        title: editForm.title,
        description: editForm.description,
        case_notes: editForm.case_notes
      });
      
      setIsEditing(false);
      toast({
        title: "Case updated",
        description: "Case details have been successfully updated.",
      });
      
    } catch (error) {
      console.error('Error updating case:', error);
      toast({
        title: "Error updating case",
        description: "Failed to update case details. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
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

  if (!user || !isLawyer()) {
    navigate('/lawyer-sign-in');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!case_) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow container mx-auto py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Case Not Found</h1>
            <p className="text-muted-foreground mb-4">The requested case was not found.</p>
            <Button onClick={() => navigate('/lawyer-dashboard')}>
              Back to Dashboard
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm" onClick={() => navigate('/lawyer-dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{case_.title}</h1>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className={getStatusColor(case_.status)}>
                  {case_.status.replace('_', ' ')}
                </Badge>
                <Badge className={getPriorityColor(case_.priority)}>
                  {case_.priority}
                </Badge>
                {case_.case_type && (
                  <Badge variant="outline">{case_.case_type}</Badge>
                )}
              </div>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" asChild>
              <Link to={`/case/${case_.id}/messages`}>
                <MessageSquare className="h-4 w-4 mr-2" />
                Messages
              </Link>
            </Button>
            <CreateAppointmentDialog 
              defaultClientId={case_.client_id}
              defaultCaseId={case_.id}
              triggerButton={
                <Button variant="outline" data-testid="button-create-appointment-from-case">
                  <CalendarDays className="h-4 w-4 mr-2" />
                  Create Appointment
                </Button>
              }
            />
            {!isEditing ? (
              <Button onClick={() => setIsEditing(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Case
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveChanges}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Case Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Case Details</CardTitle>
                <CardDescription>
                  {isEditing ? 'Edit case information' : 'Case information and description'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Case Title</label>
                      <Input
                        value={editForm.title}
                        onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                        placeholder="Case title"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Description</label>
                      <Textarea
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        placeholder="Case description"
                        className="min-h-[100px]"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Case Notes</label>
                      <Textarea
                        value={editForm.case_notes}
                        onChange={(e) => setEditForm({ ...editForm, case_notes: e.target.value })}
                        placeholder="Internal case notes"
                        className="min-h-[80px]"
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <h4 className="font-medium mb-2">Description</h4>
                      <p className="text-gray-700">{case_.description || 'No description provided.'}</p>
                    </div>
                    {case_.case_notes && (
                      <div>
                        <h4 className="font-medium mb-2">Case Notes</h4>
                        <p className="text-gray-700">{case_.case_notes}</p>
                      </div>
                    )}
                  </>
                )}
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <span className="text-sm text-muted-foreground">Created</span>
                    <p className="font-medium">{new Date(case_.created_at).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Last Updated</span>
                    <p className="font-medium">{new Date(case_.updated_at).toLocaleDateString()}</p>
                  </div>
                  {case_.due_date && (
                    <div>
                      <span className="text-sm text-muted-foreground">Due Date</span>
                      <p className="font-medium flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(case_.due_date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                  {case_.statute_limitations_date && (
                    <div>
                      <span className="text-sm text-muted-foreground flex items-center">
                        <AlertTriangle className="h-4 w-4 mr-1 text-red-500" />
                        Statute of Limitations
                      </span>
                      <p className="font-medium text-red-600">
                        {new Date(case_.statute_limitations_date).toLocaleDateString()}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            {(case_.hourly_rate || case_.case_fee || case_.retainer_amount) && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Financial Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {case_.hourly_rate && (
                      <div>
                        <span className="text-sm text-muted-foreground">Hourly Rate</span>
                        <p className="font-medium">${case_.hourly_rate}/hour</p>
                      </div>
                    )}
                    {case_.case_fee && (
                      <div>
                        <span className="text-sm text-muted-foreground">Case Fee</span>
                        <p className="font-medium">${case_.case_fee}</p>
                      </div>
                    )}
                    {case_.retainer_amount && (
                      <div>
                        <span className="text-sm text-muted-foreground">Retainer</span>
                        <p className="font-medium">${case_.retainer_amount}</p>
                      </div>
                    )}
                    {case_.estimated_hours && (
                      <div>
                        <span className="text-sm text-muted-foreground">Estimated Hours</span>
                        <p className="font-medium">{case_.estimated_hours} hours</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Client Information Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {case_.client_first_name && case_.client_last_name && (
                  <div>
                    <span className="text-sm text-muted-foreground">Name</span>
                    <p className="font-medium">{case_.client_first_name} {case_.client_last_name}</p>
                  </div>
                )}
                
                {case_.client_email && (
                  <div>
                    <span className="text-sm text-muted-foreground">Email</span>
                    <p className="font-medium flex items-center">
                      <Mail className="h-4 w-4 mr-2" />
                      <a href={`mailto:${case_.client_email}`} className="text-primary hover:underline">
                        {case_.client_email}
                      </a>
                    </p>
                  </div>
                )}
                
                {case_.client_phone && (
                  <div>
                    <span className="text-sm text-muted-foreground">Phone</span>
                    <p className="font-medium flex items-center">
                      <Phone className="h-4 w-4 mr-2" />
                      <a href={`tel:${case_.client_phone}`} className="text-primary hover:underline">
                        {case_.client_phone}
                      </a>
                    </p>
                  </div>
                )}
                
                {(case_.client_address || case_.client_city || case_.client_state) && (
                  <div>
                    <span className="text-sm text-muted-foreground">Address</span>
                    <p className="font-medium flex items-start">
                      <MapPin className="h-4 w-4 mr-2 mt-0.5" />
                      <span>
                        {case_.client_address && <>{case_.client_address}<br /></>}
                        {case_.client_city && case_.client_state && (
                          <>{case_.client_city}, {case_.client_state} {case_.client_zip}</>
                        )}
                      </span>
                    </p>
                  </div>
                )}

                {case_.preferred_communication && (
                  <div>
                    <span className="text-sm text-muted-foreground">Preferred Communication</span>
                    <p className="font-medium capitalize">{case_.preferred_communication}</p>
                  </div>
                )}

                {(case_.emergency_contact_name || case_.emergency_contact_phone) && (
                  <div className="pt-4 border-t">
                    <span className="text-sm text-muted-foreground">Emergency Contact</span>
                    {case_.emergency_contact_name && (
                      <p className="font-medium">{case_.emergency_contact_name}</p>
                    )}
                    {case_.emergency_contact_phone && (
                      <p className="font-medium">
                        <a href={`tel:${case_.emergency_contact_phone}`} className="text-primary hover:underline">
                          {case_.emergency_contact_phone}
                        </a>
                      </p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {case_.referral_source && (
                  <div>
                    <span className="text-sm text-muted-foreground">Referral Source</span>
                    <p className="font-medium">{case_.referral_source}</p>
                  </div>
                )}
                
                <div>
                  <span className="text-sm text-muted-foreground">Conflict Check</span>
                  <p className="font-medium">
                    {case_.conflict_check_completed ? (
                      <span className="text-green-600">✓ Completed</span>
                    ) : (
                      <span className="text-red-600">✗ Pending</span>
                    )}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CaseDetailPage;