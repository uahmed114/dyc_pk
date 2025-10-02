
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQ = () => {
  const faqs = [
    {
      id: "item-1",
      question: "How do I find the right lawyer for my case?",
      answer: "You can search for lawyers by practice area, location, and specific legal needs using our advanced search filters. Our platform matches you with qualified attorneys based on your requirements."
    },
    {
      id: "item-2", 
      question: "Are the lawyers on your platform verified?",
      answer: "Yes, all lawyers on our platform are verified licensed attorneys. We verify their credentials, bar membership, and professional standing before they can join our network."
    },
    {
      id: "item-3",
      question: "How much does it cost to use Drop Your Case.pk?",
      answer: "Browsing and searching for lawyers is free. We offer various subscription plans for enhanced features. Lawyers set their own rates for legal services."
    },
    {
      id: "item-4",
      question: "Can I message lawyers directly through the platform?",
      answer: "Yes, you can contact lawyers directly through our secure messaging system. Some lawyers also offer phone consultations and video calls."
    },
    {
      id: "item-5",
      question: "What practice areas do you cover?",
      answer: "We cover all major practice areas including personal injury, family law, criminal defense, business law, real estate, immigration, and many more."
    },
    {
      id: "item-6",
      question: "How do I know if a lawyer is available?",
      answer: "Lawyers update their availability status on their profiles. You can also check their response time and current caseload information."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Frequently Asked Questions" 
              description="Find answers to common questions about our legal services platform"
              className="text-white"
              variant="dark"
            />
          </div>
        </div>
        
        <div className="container py-12">
          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="w-full space-y-4">
              {faqs.map((faq) => (
                <AccordionItem key={faq.id} value={faq.id} className="bg-white rounded-lg shadow-sm border">
                  <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                    <span className="font-semibold text-gray-900">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default FAQ;
