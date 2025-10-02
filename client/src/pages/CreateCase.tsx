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
import { CaseService } from '@/services/platform/caseService';
import { useToast } from '@/hooks/use-toast';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

const createCaseSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  case_type: z.string().min(1, "Please select a case type"),
  lawyer_id: z.string().min(1, "Please select a lawyer"),
});

type CreateCaseForm = z.infer<typeof createCaseSchema>;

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
  { value: 'other', label: 'Other' },
];

const CreateCasePage = () => {
  const { user, isClient } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const form = useForm<CreateCaseForm>({
    resolver: zodResolver(createCaseSchema),
    defaultValues: {
      title: '',
      description: '',
      case_type: '',
      lawyer_id: '',
    },
  });

  const onSubmit = async (data: CreateCaseForm) => {
    if (!user || !isClient()) {
      toast({
        title: "Access denied",
        description: "Only clients can create cases.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      
      const newCase = await CaseService.createCase({
        title: data.title,
        description: data.description,
        case_type: data.case_type,
        lawyer_id: data.lawyer_id
      });
      
      toast({
        title: "Case created successfully",
        description: "Your case has been created and assigned to the lawyer.",
      });
      
      // Redirect to the case detail page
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
    navigate('/sign-in');
    return null;
  }

  if (!isClient()) {
    navigate('/');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold">Create New Case</h1>
            <p className="text-muted-foreground">
              Describe your legal matter and we'll connect you with the right lawyer.
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Case Details</CardTitle>
              <CardDescription>
                Provide information about your legal case to get started.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Case Title</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Brief title describing your case"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="case_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Case Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select the type of legal matter" />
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
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Case Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Provide detailed information about your legal situation, including relevant facts, timeline, and what you hope to achieve..."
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
                    name="lawyer_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Select Lawyer</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Lawyer ID (temporary - will be replaced with lawyer selector)"
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-sm text-muted-foreground">
                          Note: In the final version, this will be a searchable lawyer selector.
                        </p>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => navigate('/client-dashboard')}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Creating Case...' : 'Create Case'}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What happens next?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Case Review</h4>
                  <p className="text-sm text-muted-foreground">
                    The selected lawyer will review your case details and contact you within 24 hours.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Initial Consultation</h4>
                  <p className="text-sm text-muted-foreground">
                    Schedule a consultation to discuss your case in detail and explore legal options.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Legal Representation</h4>
                  <p className="text-sm text-muted-foreground">
                    If you decide to proceed, the lawyer will begin working on your case with regular updates.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CreateCasePage;