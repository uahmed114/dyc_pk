
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Users, TrendingUp, BookOpen, MessageSquare, Shield } from 'lucide-react';

const LawyerResources = () => {
  const resources = [
    {
      icon: <FileText className="h-8 w-8 text-brand-600" />,
      title: "Practice Management Tools",
      description: "Streamline your practice with our integrated case management and client communication tools.",
      features: ["Case tracking", "Document management", "Time tracking", "Billing integration"]
    },
    {
      icon: <Users className="h-8 w-8 text-brand-600" />,
      title: "Client Acquisition",
      description: "Grow your practice with tools designed to help you connect with potential clients.",
      features: ["Lead management", "Client matching", "Referral system", "Marketing tools"]
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-brand-600" />,
      title: "Business Analytics",
      description: "Track your practice performance with detailed analytics and reporting.",
      features: ["Revenue tracking", "Client metrics", "Case analytics", "Growth insights"]
    },
    {
      icon: <BookOpen className="h-8 w-8 text-brand-600" />,
      title: "Legal Research",
      description: "Access comprehensive legal research tools and databases.",
      features: ["Case law database", "Statute search", "Legal forms", "Research templates"]
    },
    {
      icon: <MessageSquare className="h-8 w-8 text-brand-600" />,
      title: "Communication Platform",
      description: "Secure messaging and video conferencing with clients and colleagues.",
      features: ["Encrypted messaging", "Video consultations", "File sharing", "Calendar integration"]
    },
    {
      icon: <Shield className="h-8 w-8 text-brand-600" />,
      title: "Compliance & Ethics",
      description: "Stay compliant with ethical guidelines and professional standards.",
      features: ["Ethics training", "Compliance monitoring", "Professional guidelines", "Best practices"]
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Lawyer Resources" 
              description="Tools and resources to help you grow and manage your legal practice"
              className="text-white"
              variant="dark"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resources.map((resource, index) => (
              <Card key={index} className="h-full">
                <CardHeader>
                  <div className="mb-4">
                    {resource.icon}
                  </div>
                  <CardTitle>{resource.title}</CardTitle>
                  <CardDescription>{resource.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 mb-6">
                    {resource.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="text-sm text-gray-600 flex items-center">
                        <span className="w-2 h-2 bg-brand-600 rounded-full mr-3"></span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full">Learn More</Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-16 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-gray-600 mb-8">Join thousands of lawyers who trust Drop Your Case.pk to grow their practice.</p>
            <Button size="lg" className="mr-4">Join Our Platform</Button>
            <Button size="lg" variant="outline">Contact Sales</Button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default LawyerResources;
