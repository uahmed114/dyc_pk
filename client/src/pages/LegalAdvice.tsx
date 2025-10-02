
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const LegalAdvice = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50 py-12">
        <div className="container">
          <PageHeader 
            title="Legal Advice" 
            description="Expert legal advice and resources for your situation"
            variant="light"
          />
          
          <div className="mt-8 bg-white p-8 rounded-lg shadow-sm">
            <h2 className="text-2xl font-bold mb-4">Getting Started</h2>
            <p className="text-gray-700 mb-4">
              Our platform offers various ways to get legal advice from qualified professionals. Whether you need quick answers to legal questions or in-depth consultation for complex cases, we've got you covered.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8 mt-8">
              <div className="border p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-3">Ask a Lawyer</h3>
                <p className="text-gray-600 mb-4">
                  Get quick answers to your legal questions from verified attorneys in your area.
                </p>
                <ul className="list-disc pl-5 text-gray-600 mb-4">
                  <li>24/7 availability</li>
                  <li>Expertise in various practice areas</li>
                  <li>Confidential and secure</li>
                </ul>
              </div>
              
              <div className="border p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-3">Legal Resources</h3>
                <p className="text-gray-600 mb-4">
                  Access our extensive library of legal articles, guides, and templates.
                </p>
                <ul className="list-disc pl-5 text-gray-600 mb-4">
                  <li>State-specific legal information</li>
                  <li>Document templates</li>
                  <li>Detailed guides on common legal issues</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-3">Legal Consultation Plans</h3>
              <p className="text-gray-600 mb-4">
                Choose from our various consultation plans to get ongoing legal advice and support.
              </p>
              <div className="mt-4">
                <a href="/plans" className="text-brand-600 hover:text-brand-700 font-medium">
                  View our plans and pricing →
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default LegalAdvice;
