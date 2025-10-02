import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const AdvertisingPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Advertising Policy" 
              description="Our advertising standards and disclosure policies"
              className="text-white"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-8">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Advertising Standards</h2>
                <p className="text-gray-600 mb-4">
                  Drop Your Case.pk maintains strict advertising standards to ensure our users receive 
                  relevant, appropriate, and non-misleading advertisements. We partner with reputable 
                  advertising networks and carefully review all advertising content.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Ad Network Partners</h2>
                <p className="text-gray-600 mb-4">
                  We work with the following advertising partners:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>Google AdSense - Display and text advertisements</li>
                  <li>Third-party advertising networks that meet our quality standards</li>
                  <li>Direct partnerships with legal service providers</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Advertisement Disclosure</h2>
                <p className="text-gray-600 mb-4">
                  We clearly distinguish between editorial content and paid advertisements. 
                  Sponsored content and advertisements are clearly labeled as such. We never 
                  compromise our editorial integrity for advertising revenue.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Prohibited Advertising Content</h2>
                <p className="text-gray-600 mb-4">
                  We do not accept advertisements for:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>Illegal services or products</li>
                  <li>Misleading or false legal claims</li>
                  <li>Adult content or services</li>
                  <li>Content that violates our community standards</li>
                  <li>Unethical legal practices</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Data and Privacy</h2>
                <p className="text-gray-600 mb-4">
                  Our advertising partners may use cookies and tracking technologies to deliver 
                  relevant advertisements. This is covered in detail in our Privacy Policy. 
                  Users can manage their advertising preferences through their browser settings.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">User Control</h2>
                <p className="text-gray-600 mb-4">
                  Users can report inappropriate advertisements and manage their ad preferences. 
                  We investigate all reports promptly and take appropriate action when necessary.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
                <p className="text-gray-600">
                  For questions about our advertising policies or to report inappropriate ads, 
                  please contact us at{' '}
                  <a href="mailto:advertising@dropyourcase.com" className="text-brand-600 hover:text-brand-700">
                    advertising@dropyourcase.com
                  </a>
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default AdvertisingPolicy;