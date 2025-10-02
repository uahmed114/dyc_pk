import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, DollarSign, User, FileText, Clock, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { LawyerCaseService, LawyerCaseData } from '@/services/platform/lawyerCaseService';

const lawyerCaseSchema = z.object({
  // Client Information
  client_first_name: z.string().min(2, "First name must be at least 2 characters"),
  client_last_name: z.string().min(2, "Last name must be at least 2 characters"),
  client_email: z.string().email("Please enter a valid email address"),
  client_phone: z.string().min(10, "Please enter a valid phone number"),
  client_address: z.string().min(5, "Address is required"),
  client_city: z.string().min(2, "City is required"),
  client_state: z.string().min(2, "State is required"),
  client_zip: z.string().min(5, "ZIP code is required"),
  preferred_communication: z.enum(['email', 'phone', 'text', 'mail']).default('email'),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  
  // Case Details
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  case_type: z.string().min(1, "Please select a case type"),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
  due_date: z.date().optional(),
  statute_limitations_date: z.date().optional(),
  
  // Financial Information
  hourly_rate: z.number().positive("Hourly rate must be positive").optional(),
  estimated_hours: z.number().positive("Estimated hours must be positive").optional(),
  case_fee: z.number().positive("Case fee must be positive").optional(),
  retainer_amount: z.number().positive("Retainer amount must be positive").optional(),
  
  // Additional Information
  referral_source: z.string().optional(),
  initial_notes: z.string().optional(),
  conflict_check_completed: z.boolean().default(false),
});

type LawyerCaseForm = z.infer<typeof lawyerCaseSchema>;

const CASE_TYPES = [
  { value: 'family', label: 'Family Law' },
  { value: 'criminal', label: 'Criminal Defense' },
  { value: 'corporate', label: 'Corporate Law' },
  { value: 'personal_injury', label: 'Personal Injury' },
  { value: 'real_estate', label: 'Real Estate' },
  { value: 'employment', label: 'Employment Law' },
  { value: 'immigration', label: 'Immigration' },
  { value: 'bankruptcy', label: 'Bankruptcy' },
  { value: 'intellectual_property', label: 'Intellectual Property' },
  { value: 'tax', label: 'Tax Law' },
  { value: 'contract', label: 'Contract Law' },
  { value: 'estate_planning', label: 'Estate Planning' },
  { value: 'other', label: 'Other' },
];

const COMMUNICATION_METHODS = [
  { value: 'email', label: 'Email' },
  { value: 'phone', label: 'Phone' },
  { value: 'text', label: 'Text Message' },
  { value: 'mail', label: 'Mail' },
];

const PRIORITY_LEVELS = [
  { value: 'low', label: 'Low', color: 'text-green-600' },
  { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
  { value: 'high', label: 'High', color: 'text-orange-600' },
  { value: 'urgent', label: 'Urgent', color: 'text-red-600' },
];

const LawyerNewCasePage = () => {
  const { user, isLawyer } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('client');

  const form = useForm<LawyerCaseForm>({
    resolver: zodResolver(lawyerCaseSchema),
    defaultValues: {
      client_first_name: '',
      client_last_name: '',
      client_email: '',
      client_phone: '',
      client_address: '',
      client_city: '',
      client_state: '',
      client_zip: '',
      preferred_communication: 'email',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      title: '',
      description: '',
      case_type: '',
      priority: 'medium',
      referral_source: '',
      initial_notes: '',
      conflict_check_completed: false,
    },
  });

  const onSubmit = async (data: LawyerCaseForm) => {
    if (!user || !isLawyer()) {
      toast({
        title: "Access denied",
        description: "Only lawyers can create cases.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      const newCase = await LawyerCaseService.createLawyerCase(data as LawyerCaseData);
      
      toast({
        title: "Case created successfully",
        description: `Case "${data.title}" has been created for ${data.client_first_name} ${data.client_last_name}.`,
      });
      
      // Redirect to the case detail page or lawyer dashboard
      navigate(`/case/${newCase.id}`);
      
    } catch (error) {
      console.error('Error creating case:', error);
      toast({
        title: "Error creating case",
        description: "Failed to create case. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    navigate('/lawyer-sign-in');
    return null;
  }

  if (!isLawyer()) {
    navigate('/lawyer-dashboard');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Create New Case</h1>
              <p className="text-muted-foreground">
                Add a new client and case to your practice management system.
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate('/lawyer-dashboard')}>
              Back to Dashboard
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                New Case Information
              </CardTitle>
              <CardDescription>
                Fill out the client and case details below. All required fields must be completed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="client" className="flex items-center gap-2">
                        <User className="h-4 w-4" />
                        Client Info
                      </TabsTrigger>
                      <TabsTrigger value="case" className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Case Details
                      </TabsTrigger>
                      <TabsTrigger value="financial" className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        Financial
                      </TabsTrigger>
                      <TabsTrigger value="notes" className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Notes & Dates
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="client" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="client_first_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="John" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="client_last_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="client_email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address *</FormLabel>
                              <FormControl>
                                <Input type="email" placeholder="john.doe@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="client_phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone Number *</FormLabel>
                              <FormControl>
                                <Input placeholder="(555) 123-4567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="preferred_communication"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Preferred Communication</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select communication method" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {COMMUNICATION_METHODS.map((method) => (
                                    <SelectItem key={method.value} value={method.value}>
                                      {method.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="client_address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address *</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main Street" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="client_city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City *</FormLabel>
                              <FormControl>
                                <Input placeholder="Los Angeles" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="client_state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>State *</FormLabel>
                              <FormControl>
                                <Input placeholder="CA" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="client_zip"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>ZIP Code *</FormLabel>
                              <FormControl>
                                <Input placeholder="90210" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="emergency_contact_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Emergency Contact Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Jane Doe" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="emergency_contact_phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Emergency Contact Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="(555) 987-6543" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="case" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Case Title *</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Divorce Proceedings - John vs Jane Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="case_type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Case Type *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select case type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {CASE_TYPES.map((type) => (
                                    <SelectItem key={type.value} value={type.value}>
                                      {type.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="priority"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Priority Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {PRIORITY_LEVELS.map((priority) => (
                                    <SelectItem key={priority.value} value={priority.value}>
                                      <span className={priority.color}>{priority.label}</span>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Case Description *</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Detailed description of the legal matter, including background, key issues, client objectives, and any relevant circumstances..."
                                className="min-h-[120px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="due_date"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Due Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick a date</span>
                                      )}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) => date < new Date()}
                                    initialFocus
                                    className={cn("p-3 pointer-events-auto")}
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="statute_limitations_date"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel className="flex items-center gap-2">
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                Statute of Limitations
                              </FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick a date</span>
                                      )}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    initialFocus
                                    className={cn("p-3 pointer-events-auto")}
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="financial" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="hourly_rate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Hourly Rate ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="350.00" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="estimated_hours"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estimated Hours</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="20" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseInt(e.target.value) || undefined)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="case_fee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Flat Case Fee ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="5000.00" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="retainer_amount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Retainer Amount ($)</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="2500.00" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="notes" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="referral_source"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Referral Source</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Google Search, Referral from John Smith, Yellow Pages" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="initial_notes"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Initial Case Notes</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Initial consultation notes, important observations, client concerns, next steps..."
                                className="min-h-[120px]"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="conflict_check_completed"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel>
                                Conflict of Interest Check Completed
                              </FormLabel>
                              <p className="text-sm text-muted-foreground">
                                I have performed a conflict of interest check and confirmed no conflicts exist for this case.
                              </p>
                            </div>
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-between pt-6 border-t">
                    <div className="flex space-x-2">
                      {activeTab !== 'client' && (
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => {
                            const tabs = ['client', 'case', 'financial', 'notes'];
                            const currentIndex = tabs.indexOf(activeTab);
                            if (currentIndex > 0) setActiveTab(tabs[currentIndex - 1]);
                          }}
                        >
                          Previous
                        </Button>
                      )}
                      {activeTab !== 'notes' && (
                        <Button 
                          type="button" 
                          variant="outline"
                          onClick={() => {
                            const tabs = ['client', 'case', 'financial', 'notes'];
                            const currentIndex = tabs.indexOf(activeTab);
                            if (currentIndex < tabs.length - 1) setActiveTab(tabs[currentIndex + 1]);
                          }}
                        >
                          Next
                        </Button>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => navigate('/lawyer-dashboard')}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" disabled={loading}>
                        {loading ? 'Creating Case...' : 'Create Case'}
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default LawyerNewCasePage;