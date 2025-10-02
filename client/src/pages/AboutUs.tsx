
import React from 'react';
import { Mail, MapPin, Phone, Users, FileText, Award } from 'lucide-react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const AboutUs = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <MainNav />
      <div className="container py-12 flex-1">
        <PageHeader 
          title="About Drop Your Case.pk"
          description="Connecting clients with quality legal representation since 2023"
          className="mb-8"
          variant="light"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <div>
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-gray-600 mb-4">
              At Drop Your Case.pk, we believe that everyone deserves access to quality legal representation. Our mission is to simplify the process of finding the right lawyer for your specific needs, making legal help accessible to all.
            </p>
            <p className="text-gray-600">
              We've built a platform that connects clients with qualified attorneys across various practice areas, ensuring that you have the support you need when navigating complex legal situations.
            </p>
          </div>
          <div className="bg-gray-100 rounded-lg overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80" 
              alt="Team working together" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6 text-center">What Sets Us Apart</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="mb-4 text-primary">
                <Users size={36} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Vetted Professionals</h3>
              <p className="text-gray-600">
                We carefully screen all attorneys on our platform to ensure they meet our high standards of professionalism and expertise.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="mb-4 text-primary">
                <FileText size={36} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Transparent Process</h3>
              <p className="text-gray-600">
                Our platform provides clear information about each lawyer's experience, fees, and client reviews to help you make informed decisions.
              </p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm border">
              <div className="mb-4 text-primary">
                <Award size={36} />
              </div>
              <h3 className="text-xl font-semibold mb-2">Client Satisfaction</h3>
              <p className="text-gray-600">
                We prioritize your experience and continuously improve our platform based on client feedback and needs.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 p-8 rounded-lg mb-12">
          <h2 className="text-2xl font-bold mb-6">Our Story</h2>
          <p className="text-gray-600 mb-4">
            Drop Your Case.pk was founded in 2023 by a team of legal professionals and technology experts who recognized the challenges many people face when trying to find appropriate legal representation.
          </p>
          <p className="text-gray-600 mb-4">
            What started as a small directory has grown into a comprehensive platform connecting thousands of clients with qualified attorneys across the country. Our team is dedicated to continuing this growth while maintaining our core values of accessibility, transparency, and quality.
          </p>
          <p className="text-gray-600">
            Today, we're proud to be one of the leading legal matchmaking services, helping individuals and businesses find the right legal support for their specific needs.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AboutUs;
