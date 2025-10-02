import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const Disclaimer = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Disclaimer" 
              description="Important legal disclaimers and limitations of our services"
              className="text-white"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-8">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Legal Disclaimer</h2>
                <p className="text-gray-600 mb-4">
                  The information provided on Drop Your Case.pk is for general informational purposes only. 
                  Nothing on this website constitutes legal advice or creates an attorney-client relationship.
                </p>
                <p className="text-gray-600 mb-4">
                  The content on this website is not intended as legal advice and should not be relied upon 
                  for any legal matters. Always consult with a qualified attorney for legal advice specific 
                  to your situation.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">No Attorney-Client Relationship</h2>
                <p className="text-gray-600 mb-4">
                  Use of this website does not create an attorney-client relationship between Drop Your Case.pk 
                  or any affiliated attorneys and users. Such a relationship is only formed when a written 
                  agreement is executed between the client and the attorney.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Third-Party Information</h2>
                <p className="text-gray-600 mb-4">
                  Drop Your Case.pk provides a platform to connect clients with lawyers. We do not endorse 
                  or guarantee the services of any attorney listed on our platform. All attorney information 
                  is provided by the attorneys themselves or from publicly available sources.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Limitation of Liability</h2>
                <p className="text-gray-600 mb-4">
                  Drop Your Case.pk shall not be liable for any damages arising from the use of this website 
                  or any services obtained through attorneys found on this platform. Users assume all 
                  responsibility for their legal matters and attorney selection.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Accuracy of Information</h2>
                <p className="text-gray-600 mb-4">
                  While we strive to provide accurate and up-to-date information, we make no warranties 
                  about the completeness, reliability, or accuracy of the information on this website. 
                  Laws change frequently and vary by jurisdiction.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Information</h2>
                <p className="text-gray-600">
                  If you have questions about this disclaimer, please contact us at{' '}
                  <a href="mailto:legal@dropyourcase.com" className="text-brand-600 hover:text-brand-700">
                    legal@dropyourcase.com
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

export default Disclaimer;