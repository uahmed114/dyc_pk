
import React from "react";
import MainNav from "@/components/navigation/main-nav";
import Footer from "@/components/footer";
import { PageHeader } from "@/components/ui/page-header";

const Terms = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <MainNav />
      <div className="container py-8 flex-1">
        <PageHeader
          title="Terms of Use"
          description="Last updated: June 2023"
          className="mb-8"
        />
        
        <div className="prose prose-gray max-w-none">
          <p className="text-lg mb-6">
            These Terms of Use ("TOU") apply to the websites, mobile applications, software, and other products and services (collectively, the "Services") provided by Drop Your Case, LLC ("Drop Your Case," "we," "our," or "us"). By accessing or using any of our Services, you (the "User") agree to be bound by these Terms of Use as a legal agreement between you and Drop Your Case.
          </p>
          
          <p className="text-lg font-semibold mb-2">
            If you do not agree to these Terms, please discontinue all use of our Services immediately.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Eligibility & Scope</h2>
          <p>
            Our Services are intended for users 18 years of age and older. If you are under 18, you may not access or use our Services. These Terms govern your use of any site or service that links to them.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Use of Services</h2>
          <p>
            We grant you a limited, non-exclusive, revocable license to access and use the Services in accordance with these Terms. This license does not permit resale or commercial use except as expressly authorized in writing by Drop Your Case. You are solely responsible for your use of the Services and any content you post or submit.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Content Moderation</h2>
          <p>
            Drop Your Case reserves the right—but is not obligated—to moderate, remove, or restrict content or user activity that violates these Terms, our policies, or applicable law. This includes user profiles, reviews, messages, and listings. Moderation decisions are made at our sole discretion and do not create any expectation of continued availability of any content or feature.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">User Conduct</h2>
          <p>You agree not to use our Services:</p>
          <ul className="list-disc ml-6 mb-4">
            <li>For any unlawful purpose;</li>
            <li>To post or transmit any harmful, misleading, or infringing content;</li>
            <li>To collect or harvest personal information from other users;</li>
            <li>To circumvent technical protections or interfere with the operation of our Services.</li>
          </ul>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Accounts</h2>
          <p>
            You may be required to create an account to use certain features. You are responsible for all activity under your account and agree not to share login credentials. Drop Your Case may suspend or terminate accounts that violate these Terms.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Lawyer Listings and Interactions</h2>
          <p>
            Drop Your Case provides a platform for lawyers to publish profiles and for clients to connect with legal professionals. We do not endorse, guarantee, or verify any information provided by lawyers or other users. All interactions between users are at your own risk, and Drop Your Case is not liable for any dispute or outcome.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Intellectual Property</h2>
          <p>
            All content and software associated with the Services, including trademarks, logos, and original works, are owned or licensed by Drop Your Case and protected by intellectual property laws. You may not use our brand or content without express permission.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Fees and Payments</h2>
          <p>
            Some features of our Services may be subject to payment, including premium lawyer listings, advertising, or other tools. By providing payment information, you authorize us or our third-party payment processor to charge you in accordance with our pricing and billing terms.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Termination</h2>
          <p>
            We reserve the right to suspend or terminate your access to our Services at our discretion, including for violations of these Terms. You may terminate your account at any time.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Disclaimers</h2>
          <p>
            Drop Your Case provides the Services "as is" and "as available" without warranties of any kind, express or implied. We do not guarantee the accuracy, safety, or legality of any user content or interactions.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, Drop Your Case and its affiliates shall not be liable for any indirect, incidental, consequential, or punitive damages, or any loss of data, revenue, or use arising from or related to the Services or these Terms.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Indemnification</h2>
          <p>
            You agree to defend, indemnify, and hold harmless Drop Your Case and its officers, employees, and agents from any claims or damages arising out of your use of the Services, your content, or your violation of these Terms.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Privacy</h2>
          <p>
            Our use of your information is governed by our Privacy Policy. By using the Services, you consent to our collection and use of personal data as described therein.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Changes to Terms</h2>
          <p>
            We may update these Terms from time to time. Continued use of the Services after changes are made constitutes acceptance of the revised Terms.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Governing Law</h2>
          <p>
            These Terms shall be governed by the laws of the State of Tennessee, without regard to conflict of laws. Any disputes will be resolved in the state or federal courts located in Shelby County, Tennessee.
          </p>
          
          <h2 className="text-xl font-bold mt-8 mb-4">Contact Us</h2>
          <p>
            For questions or concerns, please contact us at legal@dropyourcase.com.
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Terms;
