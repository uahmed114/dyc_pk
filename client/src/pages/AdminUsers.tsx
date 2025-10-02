import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth';
import { supabase } from '@/integrations/supabase/client';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Users, Edit, Trash2, UserPlus, Shield, Phone, MapPin, Scale } from 'lucide-react';
import { logSecurityEvent, sanitizeInput } from '@/utils/security-enhanced';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';

interface User {
  id: string;
  first_name?: string;
  last_name?: string;
  user_type: string;
  phone?: string;
  office_city?: string;
  office_state?: string;
  license_state?: string;
  bar_number?: string;
  is_verified?: boolean;
  verification_status?: string;
  created_at: string;
  years_experience?: number;
}

interface CreateLawyerForm {
  firstName: string;
  lastName: string;
  phone: string;
  officeCity: string;
  officeState: string;
  licenseState: string;
  barNumber: string;
  yearsExperience: number;
}

const AdminUsers = () => {
  const { user, loading, isAdmin } = useAuth();
  const { toast } = useToast();
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [adminCheckComplete, setAdminCheckComplete] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const form = useForm<CreateLawyerForm>({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
      officeCity: '',
      officeState: '',
      licenseState: '',
      barNumber: '',
      yearsExperience: 0,
    },
  });

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (user && !loading) {
        logSecurityEvent('admin_users_access_attempt', user.id, {
          page: 'admin_users'
        });
        
        const adminStatus = await isAdmin();
        setIsAdminUser(adminStatus);
        setAdminCheckComplete(true);
        
        if (adminStatus) {
          logSecurityEvent('admin_users_access_granted', user.id);
          fetchUsers();
        } else {
          logSecurityEvent('admin_users_access_denied', user.id, {
            reason: 'insufficient_privileges'
          });
        }
      }
    };
    
    if (!loading) {
      checkAdminStatus();
    }
  }, [user, loading, isAdmin]);

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast({
        title: "Error",
        description: "Failed to load users.",
        variant: "destructive",
      });
    } finally {
      setUsersLoading(false);
    }
  };

  const createLawyer = async (data: CreateLawyerForm) => {
    try {
      // Generate a UUID for the new lawyer profile
      const newId = crypto.randomUUID();
      
      const { error } = await supabase
        .from('profiles')
        .insert({
          id: newId,
          first_name: data.firstName,
          last_name: data.lastName,
          user_type: 'lawyer',
          phone: data.phone,
          office_city: data.officeCity,
          office_state: data.officeState,
          license_state: data.licenseState,
          bar_number: data.barNumber,
          years_experience: data.yearsExperience,
          is_verified: false,
          verification_status: 'pending'
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Lawyer profile created successfully.",
      });

      setCreateDialogOpen(false);
      form.reset();
      fetchUsers();

      logSecurityEvent('admin_lawyer_created', user?.id, {
        lawyer_name: `${data.firstName} ${data.lastName}`,
        license_state: data.licenseState
      });
    } catch (error) {
      console.error('Error creating lawyer:', error);
      toast({
        title: "Error",
        description: "Failed to create lawyer profile.",
        variant: "destructive",
      });
    }
  };

  const toggleVerification = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ 
          is_verified: !currentStatus,
          verification_status: !currentStatus ? 'verified' : 'pending'
        })
        .eq('id', userId);

      if (error) throw error;

      toast({
        title: "Success",
        description: `Lawyer ${!currentStatus ? 'verified' : 'unverified'} successfully.`,
      });

      fetchUsers();
      logSecurityEvent('admin_lawyer_verification_changed', user?.id, {
        target_user_id: userId,
        new_status: !currentStatus
      });
    } catch (error) {
      console.error('Error updating verification:', error);
      toast({
        title: "Error",
        description: "Failed to update verification status.",
        variant: "destructive",
      });
    }
  };

  const handleSearch = (value: string) => {
    const sanitized = sanitizeInput(value, 100);
    setSearchQuery(sanitized);
    
    if (sanitized.length > 0) {
      logSecurityEvent('admin_user_search', user?.id, {
        query_length: sanitized.length,
        has_special_chars: /[^a-zA-Z0-9\s@.]/.test(sanitized)
      });
    }
  };

  if (loading || !adminCheckComplete || usersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user || !isAdminUser) {
    return <Navigate to="/sign-in" replace />;
  }

  const filteredUsers = users.filter(userData =>
    (userData.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
    (userData.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
    (userData.phone?.includes(searchQuery) || false) ||
    (userData.bar_number?.includes(searchQuery) || false)
  );

  const getUserTypeColor = (userType: string) => {
    switch (userType) {
      case 'admin': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'lawyer': return 'bg-primary/10 text-primary border-primary/20';
      case 'client': return 'bg-success/10 text-success border-success/20';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  const getVerificationColor = (isVerified: boolean) => {
    return isVerified 
      ? 'bg-success/10 text-success border-success/20'
      : 'bg-warning/10 text-warning border-warning/20';
  };

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-background">
        <div className="container mx-auto px-4 py-6">
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-2">
              <Users className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold">User Management</h1>
              <Shield className="h-6 w-6 text-success" />
            </div>
            <p className="text-muted-foreground">
              Manage user accounts, roles, and permissions - All actions are logged for security audit
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <CardTitle>All Users ({filteredUsers.length})</CardTitle>
                <div className="flex space-x-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search users..."
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="pl-10 w-64"
                      maxLength={100}
                    />
                  </div>
                  
                  <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add Lawyer
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Create Lawyer Account</DialogTitle>
                        <DialogDescription>
                          Add a new lawyer to the platform. They will receive login credentials separately.
                        </DialogDescription>
                      </DialogHeader>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(createLawyer)} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="firstName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>First Name</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="lastName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Last Name</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="+1-555-0123" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="officeCity"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Office City</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="officeState"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Office State</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="NY" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="licenseState"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>License State</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="NY" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="barNumber"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Bar Number</FormLabel>
                                  <FormControl>
                                    <Input {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <FormField
                            control={form.control}
                            name="yearsExperience"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Years of Experience</FormLabel>
                                <FormControl>
                                  <Input 
                                    {...field} 
                                    type="number" 
                                    min="0" 
                                    onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <div className="flex justify-end space-x-2 pt-4">
                            <Button type="button" variant="outline" onClick={() => setCreateDialogOpen(false)}>
                              Cancel
                            </Button>
                            <Button type="submit">Create Lawyer</Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Name</th>
                      <th className="text-left py-3 px-4 font-medium">Type</th>
                      <th className="text-left py-3 px-4 font-medium">Contact</th>
                      <th className="text-left py-3 px-4 font-medium">Location</th>
                      <th className="text-left py-3 px-4 font-medium">License</th>
                      <th className="text-left py-3 px-4 font-medium">Verification</th>
                      <th className="text-left py-3 px-4 font-medium">Created</th>
                      <th className="text-left py-3 px-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((userData) => (
                      <tr key={userData.id} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4">
                          <div className="font-medium">
                            {userData.first_name} {userData.last_name}
                          </div>
                          {userData.years_experience && (
                            <div className="text-sm text-muted-foreground">
                              {userData.years_experience} years exp.
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <Badge className={getUserTypeColor(userData.user_type)}>
                            {userData.user_type}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          {userData.phone && (
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Phone className="h-3 w-3 mr-1" />
                              {userData.phone}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {(userData.office_city || userData.office_state) && (
                            <div className="flex items-center text-sm text-muted-foreground">
                              <MapPin className="h-3 w-3 mr-1" />
                              {userData.office_city}, {userData.office_state}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {userData.bar_number && (
                            <div className="text-sm">
                              <div className="flex items-center">
                                <Scale className="h-3 w-3 mr-1" />
                                {userData.license_state}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {userData.bar_number}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {userData.user_type === 'lawyer' && (
                            <Badge className={getVerificationColor(userData.is_verified || false)}>
                              {userData.is_verified ? 'Verified' : 'Pending'}
                            </Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-muted-foreground">
                          {new Date(userData.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex space-x-2">
                            {userData.user_type === 'lawyer' && (
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => toggleVerification(userData.id, userData.is_verified || false)}
                              >
                                {userData.is_verified ? 'Unverify' : 'Verify'}
                              </Button>
                            )}
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => {
                                logSecurityEvent('admin_user_edit_attempt', user?.id, {
                                  target_user_id: userData.id
                                });
                                toast({
                                  title: "Edit User",
                                  description: "User edit functionality would be implemented here.",
                                });
                              }}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {filteredUsers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No users found matching your search criteria.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default AdminUsers;