
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Privacy Policy" 
              description="How we collect, use, and protect your personal information"
              className="text-white"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-8">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Information We Collect</h2>
                <p className="text-gray-600 mb-4">
                  We collect information you provide directly to us, such as when you create an account, 
                  update your profile, or contact us for support.
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>Personal information (name, email address, phone number)</li>
                  <li>Professional information for lawyers (bar number, practice areas, experience)</li>
                  <li>Usage data and analytics</li>
                  <li>Communication preferences</li>
                  <li>Cookies and tracking technologies for advertising purposes</li>
                  <li>Device information and browsing behavior</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Advertising and Cookies</h2>
                <p className="text-gray-600 mb-4">
                  We use Google AdSense and other third-party advertising networks to display advertisements 
                  on our website. These services may use cookies, web beacons, and other tracking technologies 
                  to collect information about your visits to this and other websites.
                </p>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Google AdSense</h3>
                <p className="text-gray-600 mb-4">
                  Google AdSense uses cookies to serve ads based on your prior visits to our website or other websites. 
                  Google's use of advertising cookies enables it and its partners to serve ads based on your visit to 
                  our site and/or other sites on the Internet.
                </p>
                <p className="text-gray-600 mb-4">
                  You can opt out of personalized advertising by visiting{' '}
                  <a href="https://www.google.com/settings/ads" className="text-brand-600 hover:text-brand-700 underline" target="_blank" rel="noopener noreferrer">
                    Google's Ads Settings
                  </a>{' '}
                  or by visiting{' '}
                  <a href="http://www.aboutads.info/choices/" className="text-brand-600 hover:text-brand-700 underline" target="_blank" rel="noopener noreferrer">
                    www.aboutads.info
                  </a>.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">How We Use Your Information</h2>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>To provide and improve our services</li>
                  <li>To facilitate connections between clients and lawyers</li>
                  <li>To send important updates and notifications</li>
                  <li>To ensure platform security and prevent fraud</li>
                  <li>To display relevant advertisements through our advertising partners</li>
                  <li>To analyze usage patterns and improve user experience</li>
                  <li>To comply with legal obligations and protect our rights</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Information Sharing</h2>
                <p className="text-gray-600 mb-4">
                  We do not sell or rent your personal information to third parties. We may share 
                  information in the following circumstances:
                </p>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>With your consent</li>
                  <li>With advertising partners (Google AdSense and other networks) for ad personalization</li>
                  <li>With analytics providers to understand site usage</li>
                  <li>To comply with legal obligations</li>
                  <li>To protect our rights and safety</li>
                  <li>In connection with a business transfer</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Security</h2>
                <p className="text-gray-600">
                  We implement appropriate technical and organizational measures to protect your 
                  personal information against unauthorized access, alteration, disclosure, or destruction.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
                <p className="text-gray-600">
                  If you have any questions about this Privacy Policy, please contact us at{' '}
                  <a href="mailto:privacy@dropyourcase.com" className="text-brand-600 hover:text-brand-700">
                    privacy@dropyourcase.com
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

export default Privacy;
