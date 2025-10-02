import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

interface LawyerSignUpForm {
  // Auth credentials
  email: string;
  password: string;
  confirmPassword: string;
  
  // Personal info
  firstName: string;
  lastName: string;
  phone: string;
  
  // Professional info
  barNumber: string;
  licenseState: string;
  yearsExperience: number;
  bio: string;
  
  // Office info
  firmName: string;
  officeAddress: string;
  officeCity: string;
  officeState: string;
  officeZip: string;
  
  // Rates
  consultationFee: number;
  hourlyRate: number;
  
  // Agreements
  termsAccepted: boolean;
  verificationConsent: boolean;
}

const LawyerSignUp = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<LawyerSignUpForm>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    barNumber: '',
    licenseState: '',
    yearsExperience: 1,
    bio: '',
    firmName: '',
    officeAddress: '',
    officeCity: '',
    officeState: '',
    officeZip: '',
    consultationFee: 150,
    hourlyRate: 300,
    termsAccepted: false,
    verificationConsent: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!formData.email) newErrors.email = 'Email is required';
      if (!formData.password) newErrors.password = 'Password is required';
      if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
      if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
      if (!formData.firstName) newErrors.firstName = 'First name is required';
      if (!formData.lastName) newErrors.lastName = 'Last name is required';
    }

    if (stepNumber === 2) {
      if (!formData.barNumber) newErrors.barNumber = 'Bar number is required';
      if (!formData.licenseState) newErrors.licenseState = 'License state is required';
      if (formData.yearsExperience < 0) newErrors.yearsExperience = 'Years of experience cannot be negative';
      if (!formData.bio) newErrors.bio = 'Professional bio is required';
    }

    if (stepNumber === 3) {
      if (!formData.officeCity) newErrors.officeCity = 'Office city is required';
      if (!formData.officeState) newErrors.officeState = 'Office state is required';
      if (formData.consultationFee < 0) newErrors.consultationFee = 'Consultation fee cannot be negative';
      if (formData.hourlyRate < 0) newErrors.hourlyRate = 'Hourly rate cannot be negative';
    }

    if (stepNumber === 4) {
      if (!formData.termsAccepted) newErrors.termsAccepted = 'You must accept the terms and conditions';
      if (!formData.verificationConsent) newErrors.verificationConsent = 'You must consent to verification';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep(4)) return;
    
    setLoading(true);
    
    try {
      // 1. Create the auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            user_type: 'lawyer'
          }
        }
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error('Failed to create user account');

      // 2. Complete lawyer onboarding using database function (handles RLS properly)
      const { data: onboardingResult, error: onboardingError } = await supabase.rpc('complete_lawyer_onboarding', {
        p_user_id: authData.user.id,
        p_phone: formData.phone || '',
        p_bio: formData.bio,
        p_years_experience: formData.yearsExperience,
        p_office_address: formData.officeAddress || '',
        p_office_city: formData.officeCity,
        p_office_state: formData.officeState,
        p_office_zip: formData.officeZip || '',
        p_license_state: formData.licenseState,
        p_bar_number: formData.barNumber,
        p_firm_name: formData.firmName || '',
        p_consultation_fee: formData.consultationFee,
        p_hourly_rate: formData.hourlyRate
      });

      if (onboardingError) throw onboardingError;
      console.log('Onboarding result:', onboardingResult);

      toast({
        title: "Registration Successful!",
        description: "Your lawyer account has been created. Please check your email to verify your account."
      });

      navigate('/');
      
    } catch (error: any) {
      console.error('Signup error:', error);
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An error occurred during registration. Please try again."
      });
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: keyof LawyerSignUpForm, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const renderStep1 = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input
            id="firstName"
            value={formData.firstName}
            onChange={(e) => updateFormData('firstName', e.target.value)}
            placeholder="Enter first name"
          />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            value={formData.lastName}
            onChange={(e) => updateFormData('lastName', e.target.value)}
            placeholder="Enter last name"
          />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName}</p>}
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => updateFormData('email', e.target.value)}
          placeholder="Enter email address"
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone Number</Label>
        <Input
          id="phone"
          value={formData.phone}
          onChange={(e) => updateFormData('phone', e.target.value)}
          placeholder="Enter phone number"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => updateFormData('password', e.target.value)}
            placeholder="Create password"
          />
          {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={(e) => updateFormData('confirmPassword', e.target.value)}
            placeholder="Confirm password"
          />
          {errors.confirmPassword && <p className="text-sm text-destructive">{errors.confirmPassword}</p>}
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="barNumber">Bar Number</Label>
          <Input
            id="barNumber"
            value={formData.barNumber}
            onChange={(e) => updateFormData('barNumber', e.target.value)}
            placeholder="Enter bar number"
          />
          {errors.barNumber && <p className="text-sm text-destructive">{errors.barNumber}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="licenseState">License State</Label>
          <Input
            id="licenseState"
            value={formData.licenseState}
            onChange={(e) => updateFormData('licenseState', e.target.value)}
            placeholder="e.g., CA, NY, TX"
          />
          {errors.licenseState && <p className="text-sm text-destructive">{errors.licenseState}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="yearsExperience">Years of Experience</Label>
        <Input
          id="yearsExperience"
          type="number"
          min="0"
          value={formData.yearsExperience}
          onChange={(e) => updateFormData('yearsExperience', parseInt(e.target.value) || 0)}
          placeholder="Enter years of experience"
        />
        {errors.yearsExperience && <p className="text-sm text-destructive">{errors.yearsExperience}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Professional Bio</Label>
        <Textarea
          id="bio"
          value={formData.bio}
          onChange={(e) => updateFormData('bio', e.target.value)}
          placeholder="Describe your legal expertise, practice areas, and professional background..."
          rows={4}
        />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio}</p>}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="firmName">Firm Name (Optional)</Label>
        <Input
          id="firmName"
          value={formData.firmName}
          onChange={(e) => updateFormData('firmName', e.target.value)}
          placeholder="Enter law firm name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="officeAddress">Office Address (Optional)</Label>
        <Input
          id="officeAddress"
          value={formData.officeAddress}
          onChange={(e) => updateFormData('officeAddress', e.target.value)}
          placeholder="Enter office address"
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="officeCity">City</Label>
          <Input
            id="officeCity"
            value={formData.officeCity}
            onChange={(e) => updateFormData('officeCity', e.target.value)}
            placeholder="Enter city"
          />
          {errors.officeCity && <p className="text-sm text-destructive">{errors.officeCity}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="officeState">State</Label>
          <Input
            id="officeState"
            value={formData.officeState}
            onChange={(e) => updateFormData('officeState', e.target.value)}
            placeholder="e.g., CA"
          />
          {errors.officeState && <p className="text-sm text-destructive">{errors.officeState}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="officeZip">ZIP Code</Label>
          <Input
            id="officeZip"
            value={formData.officeZip}
            onChange={(e) => updateFormData('officeZip', e.target.value)}
            placeholder="Enter ZIP"
          />
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="consultationFee">Consultation Fee ($)</Label>
          <Input
            id="consultationFee"
            type="number"
            min="0"
            step="25"
            value={formData.consultationFee}
            onChange={(e) => updateFormData('consultationFee', parseFloat(e.target.value) || 0)}
            placeholder="e.g., 150"
          />
          {errors.consultationFee && <p className="text-sm text-destructive">{errors.consultationFee}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
          <Input
            id="hourlyRate"
            type="number"
            min="0"
            step="25"
            value={formData.hourlyRate}
            onChange={(e) => updateFormData('hourlyRate', parseFloat(e.target.value) || 0)}
            placeholder="e.g., 300"
          />
          {errors.hourlyRate && <p className="text-sm text-destructive">{errors.hourlyRate}</p>}
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          Your application will be reviewed for verification. You'll receive an email once approved.
        </AlertDescription>
      </Alert>

      <div className="space-y-4">
        <div className="flex items-start space-x-2">
          <Checkbox
            id="termsAccepted"
            checked={formData.termsAccepted}
            onCheckedChange={(checked) => updateFormData('termsAccepted', checked)}
          />
          <div className="space-y-1">
            <Label htmlFor="termsAccepted" className="text-sm font-medium">
              I accept the Terms and Conditions
            </Label>
            <p className="text-xs text-muted-foreground">
              By checking this box, you agree to our terms of service and privacy policy.
            </p>
          </div>
        </div>
        {errors.termsAccepted && <p className="text-sm text-destructive">{errors.termsAccepted}</p>}

        <div className="flex items-start space-x-2">
          <Checkbox
            id="verificationConsent"
            checked={formData.verificationConsent}
            onCheckedChange={(checked) => updateFormData('verificationConsent', checked)}
          />
          <div className="space-y-1">
            <Label htmlFor="verificationConsent" className="text-sm font-medium">
              I consent to verification of my credentials
            </Label>
            <p className="text-xs text-muted-foreground">
              We will verify your bar admission and professional credentials.
            </p>
          </div>
        </div>
        {errors.verificationConsent && <p className="text-sm text-destructive">{errors.verificationConsent}</p>}
      </div>
    </div>
  );

  const stepTitles = [
    'Personal Information',
    'Professional Credentials',
    'Practice Details',
    'Terms & Verification'
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                Lawyer Registration
              </CardTitle>
              <CardDescription>
                Join our verified network of legal professionals
              </CardDescription>
              
              {/* Progress indicator */}
              <div className="flex justify-center mt-4">
                <div className="flex space-x-2">
                  {[1, 2, 3, 4].map((stepNum) => (
                    <div
                      key={stepNum}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        stepNum === step
                          ? 'bg-primary text-primary-foreground'
                          : stepNum < step
                          ? 'bg-primary/20 text-primary'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {stepNum < step ? <CheckCircle className="h-4 w-4" /> : stepNum}
                    </div>
                  ))}
                </div>
              </div>
              
              <p className="text-sm text-muted-foreground mt-2">
                Step {step} of 4: {stepTitles[step - 1]}
              </p>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit}>
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}

                <div className="flex justify-between mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    disabled={step === 1}
                  >
                    Back
                  </Button>
                  
                  {step < 4 ? (
                    <Button type="button" onClick={handleNext}>
                      Next
                    </Button>
                  ) : (
                    <Button type="submit" disabled={loading}>
                      {loading ? 'Creating Account...' : 'Complete Registration'}
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default LawyerSignUp;