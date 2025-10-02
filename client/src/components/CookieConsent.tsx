import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { X, Cookie } from 'lucide-react';
import { Link } from 'react-router-dom';

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      // Show banner after a short delay
      const timer = setTimeout(() => setIsVisible(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setIsVisible(false);
  };

  const rejectCookies = () => {
    localStorage.setItem('cookie-consent', 'rejected');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <Card className="mx-auto max-w-4xl bg-white border-t-4 border-t-brand-600 shadow-lg">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <Cookie className="w-6 h-6 text-brand-600 flex-shrink-0 mt-1" />
            <div className="flex-grow">
              <h3 className="font-semibold text-gray-900 mb-2">Cookie Notice</h3>
              <p className="text-sm text-gray-600 mb-4">
                We use cookies to enhance your browsing experience, serve personalized ads or content, 
                and analyze our traffic. By clicking "Accept All", you consent to our use of cookies. 
                You can manage your preferences at any time.
              </p>
              <p className="text-xs text-gray-500 mb-4">
                This includes cookies from Google AdSense and other advertising partners. 
                Read our{' '}
                <Link to="/privacy" className="text-brand-600 hover:text-brand-700 underline">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link to="/cookies" className="text-brand-600 hover:text-brand-700 underline">
                  Cookie Policy
                </Link>{' '}
                for more information.
              </p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={rejectCookies}
              className="flex-shrink-0 p-1"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <Button 
              onClick={acceptCookies}
              className="bg-brand-600 hover:bg-brand-700 text-white flex-1 sm:flex-none"
            >
              Accept All Cookies
            </Button>
            <Button 
              onClick={rejectCookies}
              variant="outline"
              className="flex-1 sm:flex-none"
            >
              Reject Non-Essential
            </Button>
            <Link to="/cookies">
              <Button variant="ghost" className="w-full sm:w-auto">
                Cookie Settings
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CookieConsent;