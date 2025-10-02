
import React from 'react';
import { Search, User, Calendar, Star } from 'lucide-react';

const steps = [
  {
    title: "Search for Lawyers",
    description: "Find lawyers in your area who specialize in your specific legal needs.",
    icon: Search
  },
  {
    title: "Review Profiles",
    description: "Compare attorney profiles, experience, reviews, and fees.",
    icon: User
  },
  {
    title: "Schedule Consultations",
    description: "Book free or paid consultations directly through our platform.",
    icon: Calendar
  },
  {
    title: "Hire with Confidence",
    description: "Choose the right lawyer based on your consultation experience.",
    icon: Star
  }
];

const HowItWorks = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How Our Platform Works</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            We make finding and hiring the right lawyer simple and straightforward
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-center text-center">
              <div className="bg-brand-100 rounded-full p-4 mb-4">
                <step.icon className="h-8 w-8 text-brand-600" />
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm w-full h-full">
                <h3 className="font-semibold text-xl mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute transform translate-x-1/2 translate-y-12">
                  <div className="h-1 w-12 bg-gray-300"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
