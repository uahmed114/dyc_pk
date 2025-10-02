import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const EditorialPolicy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Editorial Policy" 
              description="Our commitment to quality, accuracy, and editorial standards"
              className="text-white"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-8">
            <div className="prose prose-lg max-w-none">
              <p className="text-gray-600 mb-6">Last updated: {new Date().toLocaleDateString()}</p>
              
              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Editorial Mission</h2>
                <p className="text-gray-600 mb-4">
                  Drop Your Case.pk is committed to providing accurate, helpful, and unbiased legal information 
                  to help individuals make informed decisions about their legal needs. Our editorial team 
                  maintains the highest standards of journalistic integrity and factual accuracy.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Content Standards</h2>
                <ul className="list-disc pl-6 text-gray-600 space-y-2">
                  <li>All content is thoroughly researched and fact-checked</li>
                  <li>Legal information is reviewed by qualified legal professionals</li>
                  <li>Content is updated regularly to reflect current laws and regulations</li>
                  <li>Sources are cited and verified for accuracy</li>
                  <li>Content is written in clear, accessible language</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Editorial Independence</h2>
                <p className="text-gray-600 mb-4">
                  Our editorial content is independent of our business operations. Editorial decisions 
                  are made based on the value and relevance to our readers, not commercial considerations. 
                  We clearly distinguish between editorial content and paid advertisements.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Correction Policy</h2>
                <p className="text-gray-600 mb-4">
                  When errors are brought to our attention, we promptly investigate and correct them. 
                  Significant corrections are noted at the top of the relevant article with the date 
                  of correction.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">User-Generated Content</h2>
                <p className="text-gray-600 mb-4">
                  Reviews and comments from users are moderated to ensure they meet our community 
                  standards. We remove content that is defamatory, misleading, or violates our 
                  terms of service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Expert Contributors</h2>
                <p className="text-gray-600 mb-4">
                  Our content is created and reviewed by qualified legal professionals, including 
                  licensed attorneys and legal experts. All contributors' credentials are verified 
                  and disclosed.
                </p>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Our Editorial Team</h2>
                <p className="text-gray-600">
                  For editorial inquiries, corrections, or feedback, please contact us at{' '}
                  <a href="mailto:editorial@dropyourcase.com" className="text-brand-600 hover:text-brand-700">
                    editorial@dropyourcase.com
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

export default EditorialPolicy;