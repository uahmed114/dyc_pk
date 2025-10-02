
import React, { useState } from 'react';
import { useAuth } from '@/contexts/auth';
import { UserType } from '@/types/profile';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const UserTypeSelector = () => {
  const { userType, changeUserType, profile } = useAuth();
  const [selectedType, setSelectedType] = useState<UserType>(userType || 'client');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  console.log('UserTypeSelector - Current userType:', userType);
  console.log('UserTypeSelector - Current profile:', profile);
  console.log('UserTypeSelector - Selected type:', selectedType);

  const handleSubmit = async () => {
    if (selectedType === userType) {
      toast({
        title: "No change detected",
        description: `You're already registered as ${userType} user type.`,
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await changeUserType(selectedType);
      toast({
        title: "User type updated",
        description: `Your account is now set as ${selectedType}. Please refresh the page if needed.`,
      });
      
      // Suggest appropriate next action based on new user type
      if (selectedType === 'lawyer') {
        toast({
          title: "Lawyer Dashboard Available",
          description: "You can now access the Lawyer Dashboard from the user menu.",
        });
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to update user type",
        description: error.message || "An error occurred. Please try again later.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Change Account Type</CardTitle>
        <CardDescription>
          Select whether you want to use the platform as a client or a lawyer
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup
          value={selectedType}
          onValueChange={(value) => setSelectedType(value as UserType)}
          className="flex flex-col space-y-3"
        >
          <FormItem className="flex items-center space-x-3 space-y-0">
            <FormControl>
              <RadioGroupItem value="client" />
            </FormControl>
            <FormLabel className="font-normal">
              Client (looking for legal help)
            </FormLabel>
          </FormItem>
          <FormItem className="flex items-center space-x-3 space-y-0">
            <FormControl>
              <RadioGroupItem value="lawyer" />
            </FormControl>
            <FormLabel className="font-normal">
              Lawyer (offering legal services)
            </FormLabel>
          </FormItem>
        </RadioGroup>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleSubmit} 
          disabled={isSubmitting || selectedType === userType} 
          className="w-full"
        >
          {isSubmitting ? "Updating..." : "Update Account Type"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default UserTypeSelector;
