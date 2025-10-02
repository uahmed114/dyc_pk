import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path: string;
}

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  // Map of paths to readable names
  const pathToName: Record<string, string> = {
    'find-lawyers': 'Find Lawyers',
    'practice-areas': 'Practice Areas',
    'blog': 'Legal Resources',
    'about-us': 'About Us',
    'contact-us': 'Contact Us',
    'sign-in': 'Sign In',
    'sign-up': 'Sign Up',
    'lawyer-sign-in': 'Lawyer Sign In',
    'privacy': 'Privacy Policy',
    'terms': 'Terms of Service',
    'cookies': 'Cookie Policy',
    'disclaimer': 'Disclaimer',
    'editorial-policy': 'Editorial Policy',
    'advertising-policy': 'Advertising Policy',
    'sitemap': 'Site Map',
    'faq': 'FAQ',
    'careers': 'Careers',
    'account': 'My Account',
    'lawyers': 'Lawyers',
  };

  // Don't show breadcrumbs on home page
  if (pathnames.length === 0) {
    return null;
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Home', path: '/' },
  ];

  let currentPath = '';
  pathnames.forEach((pathname) => {
    currentPath += `/${pathname}`;
    const label = pathToName[pathname] || pathname.charAt(0).toUpperCase() + pathname.slice(1);
    breadcrumbs.push({ label, path: currentPath });
  });

  return (
    <nav className="bg-gray-50 border-b">
      <div className="container py-3">
        <ol className="flex items-center space-x-2 text-sm">
          {breadcrumbs.map((breadcrumb, index) => (
            <li key={breadcrumb.path} className="flex items-center">
              {index > 0 && (
                <ChevronRight className="w-4 h-4 text-gray-400 mx-2" />
              )}
              {index === 0 && (
                <Home className="w-4 h-4 text-gray-500 mr-1" />
              )}
              {index === breadcrumbs.length - 1 ? (
                <span className="text-gray-900 font-medium">
                  {breadcrumb.label}
                </span>
              ) : (
                <Link
                  to={breadcrumb.path}
                  className="text-gray-600 hover:text-brand-600 transition-colors"
                >
                  {breadcrumb.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
};

export default Breadcrumbs;