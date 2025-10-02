
import React from 'react';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Briefcase, Building, Users, GraduationCap } from 'lucide-react';

const Careers = () => {
  const jobOpenings = [
    {
      id: 1,
      title: 'Senior Legal Counsel',
      department: 'Legal',
      location: 'New York, NY',
      type: 'Full-time',
      description: 'We are looking for an experienced legal counsel to join our growing team and provide strategic legal advice across various practice areas.',
    },
    {
      id: 2,
      title: 'Legal Content Writer',
      department: 'Marketing',
      location: 'Remote',
      type: 'Contract',
      description: 'Create compelling legal guides and articles that simplify complex legal topics for our audience of clients and legal professionals.',
    },
    {
      id: 3,
      title: 'UX/UI Designer',
      department: 'Product',
      location: 'San Francisco, CA',
      type: 'Full-time',
      description: 'Design intuitive user experiences for our platform that connects clients with legal professionals across the country.',
    },
    {
      id: 4,
      title: 'Client Success Manager',
      department: 'Operations',
      location: 'Chicago, IL',
      type: 'Full-time',
      description: 'Build and maintain relationships with both clients and lawyers using our platform, ensuring an exceptional experience for all parties.',
    },
  ];

  const benefits = [
    {
      icon: <Building className="h-10 w-10 text-primary" />,
      title: 'Flexible Work Environment',
      description: 'Work from home, our beautiful offices, or a mix of both - we support whatever helps you do your best work.'
    },
    {
      icon: <GraduationCap className="h-10 w-10 text-primary" />,
      title: 'Professional Development',
      description: 'Continuous learning opportunities with education stipends and access to courses to grow your skills.'
    },
    {
      icon: <Users className="h-10 w-10 text-primary" />,
      title: 'Collaborative Culture',
      description: 'Join a team of passionate professionals working together to transform the legal industry.'
    },
    {
      icon: <Briefcase className="h-10 w-10 text-primary" />,
      title: 'Comprehensive Benefits',
      description: 'Competitive salary, health insurance, retirement plans, and generous PTO policies.'
    }
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-brand-700 to-brand-900 text-white py-16">
          <div className="container">
            <PageHeader 
              title="Join Our Team" 
              description="Build a career with purpose at Drop Your Case.pk"
              className="text-center text-white"
              variant="dark"
            />
            <p className="mt-4 text-center text-white/80 max-w-2xl mx-auto">
              We're on a mission to transform how people connect with legal services. 
              Join us in making quality legal representation accessible to everyone.
            </p>
          </div>
        </section>
        
        {/* Culture Section */}
        <section className="py-16 bg-gray-50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Our Culture</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                At Drop Your Case.pk, we're building more than just a legal platform — we're creating a community where innovation and values meet.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xl font-semibold mb-3">Our Mission</h3>
                <p className="text-gray-600 mb-4">
                  We believe everyone deserves access to quality legal representation. Our platform bridges the gap between clients and attorneys, 
                  making the legal system more accessible and transparent for all.
                </p>
                <h3 className="text-xl font-semibold mb-3">Our Values</h3>
                <ul className="list-disc pl-5 text-gray-600 space-y-2">
                  <li>Integrity in all interactions</li>
                  <li>Accessibility for diverse backgrounds</li>
                  <li>Innovation that drives positive change</li>
                  <li>Empathy for our users' challenges</li>
                  <li>Excellence in our products and services</li>
                </ul>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-3">Life at Drop Your Case.pk</h3>
                <p className="text-gray-600 mb-4">
                  We foster a collaborative environment where every team member has the opportunity to make an impact. 
                  From our regular team events to our open communication policy, we prioritize creating a workplace 
                  where you can thrive professionally and personally.
                </p>
                <p className="text-gray-600">
                  Our diverse team brings perspectives from legal, tech, and business backgrounds, 
                  creating a rich ecosystem for innovation and growth. We celebrate our differences 
                  and learn from each other daily.
                </p>
              </div>
            </div>
          </div>
        </section>
        
        {/* Benefits Section */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Why Work With Us</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We offer more than just a job — we offer a career with purpose and benefits that support your wellbeing.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm text-center">
                  <div className="mb-4 flex justify-center">
                    {benefit.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* Open Positions Section */}
        <section className="py-16 bg-gray-50">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Open Positions</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Explore our current opportunities and find where your skills and passion fit in.
              </p>
            </div>
            
            <div className="space-y-6">
              {jobOpenings.map(job => (
                <Card key={job.id} className="shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{job.title}</CardTitle>
                        <CardDescription className="mt-1">{job.department} • {job.location}</CardDescription>
                      </div>
                      <Badge>{job.type}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600">{job.description}</p>
                  </CardContent>
                  <CardFooter>
                    <Button>Apply Now</Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </div>
        </section>
        
        {/* Application Process Section */}
        <section className="py-16">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Our Application Process</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We've designed our recruiting process to be thorough, fair, and respectful of your time.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 bg-brand-700 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">1</div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Application Review</h3>
                    <p className="text-gray-600">
                      Our team carefully reviews each application to find candidates whose skills and experience align with our needs.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 bg-brand-700 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">2</div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Initial Interview</h3>
                    <p className="text-gray-600">
                      A conversation with our recruiting team to discuss your background, experience, and interest in Drop Your Case.pk.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 bg-brand-700 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">3</div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Technical Assessment</h3>
                    <p className="text-gray-600">
                      For some roles, we'll ask you to complete a task relevant to the position to showcase your skills and approach.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 bg-brand-700 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">4</div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Team Interviews</h3>
                    <p className="text-gray-600">
                      Meet with potential teammates and stakeholders to discuss role-specific details and get to know our team.
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white p-8 rounded-lg shadow-sm">
                <h3 className="text-xl font-semibold mb-4">What We Look For</h3>
                <p className="text-gray-600 mb-6">
                  Beyond specific skills and experience, we value candidates who demonstrate:
                </p>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">✓</div>
                    <div>
                      <h4 className="font-medium">Problem-Solving Ability</h4>
                      <p className="text-sm text-gray-600">Creative approaches to challenges with practical solutions</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">✓</div>
                    <div>
                      <h4 className="font-medium">Growth Mindset</h4>
                      <p className="text-sm text-gray-600">Openness to feedback and eagerness to learn and develop</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">✓</div>
                    <div>
                      <h4 className="font-medium">Collaborative Spirit</h4>
                      <p className="text-sm text-gray-600">Ability to work effectively with diverse teams and perspectives</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="h-6 w-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0 mt-0.5">✓</div>
                    <div>
                      <h4 className="font-medium">Passion for Our Mission</h4>
                      <p className="text-sm text-gray-600">Genuine interest in making legal services more accessible</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
        
        {/* CTA Section */}
        <section className="py-16 bg-brand-700 text-white">
          <div className="container text-center">
            <h2 className="text-3xl font-bold mb-4">Ready to Join Our Team?</h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto">
              Explore our open positions and take the first step towards a rewarding career at Drop Your Case.pk.
            </p>
            <Button size="lg" className="bg-white text-brand-700 hover:bg-gray-100">
              View All Openings
            </Button>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default Careers;
