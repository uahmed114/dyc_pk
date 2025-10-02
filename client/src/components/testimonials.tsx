
import React from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const testimonials = [
  {
    quote: "Drop Your Case.pk helped me find an excellent divorce attorney when I needed it most. The process was simple and I found someone I could trust.",
    author: "Sarah T.",
    location: "Phoenix, AZ",
    rating: 5
  },
  {
    quote: "I needed legal help for my small business and had no idea where to start. Thanks to Drop Your Case.pk, I found the perfect attorney within hours.",
    author: "Michael R.",
    location: "Chicago, IL",
    rating: 5
  },
  {
    quote: "After my car accident, I was overwhelmed with medical bills. Drop Your Case.pk connected me with a personal injury lawyer who got me the settlement I deserved.",
    author: "Jennifer L.",
    location: "Atlanta, GA",
    rating: 4
  }
];

const Testimonials = () => {
  const { t } = useTranslation();
  return (
    <section className="py-16 bg-white">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">{t('home.testimonials.heading')}</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            {t('home.testimonials.subtitle')}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gray-50 p-6 rounded-lg border">
              <div className="flex text-yellow-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-5 w-5 ${i < testimonial.rating ? 'fill-current' : ''}`} 
                  />
                ))}
              </div>
              
              <blockquote className="text-gray-700 mb-6 italic">
                "{testimonial.quote}"
              </blockquote>
              
              <div className="text-sm">
                <p className="font-semibold">{testimonial.author}</p>
                <p className="text-gray-600">{testimonial.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
