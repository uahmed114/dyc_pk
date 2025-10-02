import React from 'react';
import { Link } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';

const Sitemap = () => {
  const sitePages = [
    { name: 'Home', path: '/', description: 'Main homepage and lawyer search' },
    { name: 'Find Lawyers', path: '/find-lawyers', description: 'Search and browse lawyers by location and practice area' },
    { name: 'Practice Areas', path: '/practice-areas', description: 'Browse legal practice areas and specialties' },
    { name: 'Legal Resources', path: '/blog', description: 'Legal advice, articles, and educational content' },
    { name: 'About Us', path: '/about-us', description: 'Learn about Drop Your Case.pk and our mission' },
    { name: 'Contact Us', path: '/contact-us', description: 'Get in touch with our team' },
    { name: 'FAQ', path: '/faq', description: 'Frequently asked questions' },
    { name: 'Careers', path: '/careers', description: 'Join our team' },
  ];

  const legalPages = [
    { name: 'Privacy Policy', path: '/privacy', description: 'How we protect your personal information' },
    { name: 'Terms of Service', path: '/terms', description: 'Terms and conditions of use' },
    { name: 'Cookie Policy', path: '/cookies', description: 'Information about our cookie usage' },
    { name: 'Disclaimer', path: '/disclaimer', description: 'Legal disclaimers and limitations' },
    { name: 'Editorial Policy', path: '/editorial-policy', description: 'Our content standards and editorial guidelines' },
    { name: 'Advertising Policy', path: '/advertising-policy', description: 'Our advertising standards and policies' },
  ];

  const userPages = [
    { name: 'Sign In', path: '/sign-in', description: 'Client account login' },
    { name: 'Sign Up', path: '/sign-up', description: 'Create a new client account' },
    { name: 'Lawyer Sign In', path: '/lawyer-sign-in', description: 'Lawyer account login' },
    { name: 'Account', path: '/account', description: 'Manage your account settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Site Map" 
              description="Navigate all pages and sections of Drop Your Case.pk"
              className="text-white"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-sm p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Main Pages</h2>
                <ul className="space-y-4">
                  {sitePages.map((page) => (
                    <li key={page.path} className="border-b border-gray-100 pb-3">
                      <Link 
                        to={page.path} 
                        className="text-brand-600 hover:text-brand-700 font-medium text-lg block"
                      >
                        {page.name}
                      </Link>
                      <p className="text-gray-600 text-sm mt-1">{page.description}</p>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">User Account</h2>
                <ul className="space-y-4">
                  {userPages.map((page) => (
                    <li key={page.path} className="border-b border-gray-100 pb-3">
                      <Link 
                        to={page.path} 
                        className="text-brand-600 hover:text-brand-700 font-medium text-lg block"
                      >
                        {page.name}
                      </Link>
                      <p className="text-gray-600 text-sm mt-1">{page.description}</p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="md:col-span-2">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Legal & Policies</h2>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {legalPages.map((page) => (
                    <li key={page.path} className="border-b border-gray-100 pb-3">
                      <Link 
                        to={page.path} 
                        className="text-brand-600 hover:text-brand-700 font-medium text-lg block"
                      >
                        {page.name}
                      </Link>
                      <p className="text-gray-600 text-sm mt-1">{page.description}</p>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="md:col-span-2 mt-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Additional Resources</h2>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-600 mb-2">
                    <strong>XML Sitemap:</strong> For search engines, our XML sitemap is available at{' '}
                    <a href="/sitemap.xml" className="text-brand-600 hover:text-brand-700">/sitemap.xml</a>
                  </p>
                  <p className="text-gray-600">
                    <strong>Practice Area Pages:</strong> Each practice area has its own dedicated page with relevant lawyers and information.
                  </p>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Sitemap;