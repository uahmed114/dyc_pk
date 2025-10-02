
import React from 'react';
import { Button } from '@/components/ui/button';

const CTASection = () => {
  return (
    <div className="mt-16 bg-gray-50 p-10 rounded-lg text-center">
      <h2 className="text-2xl font-bold mb-4">Not sure which plan is right for you?</h2>
      <p className="text-lg mb-6 max-w-2xl mx-auto">
        Our team is happy to help you choose the perfect plan for your needs. Schedule a free consultation today.
      </p>
      <Button size="lg" className="px-8">Contact Us</Button>
    </div>
  );
};

export default CTASection;
