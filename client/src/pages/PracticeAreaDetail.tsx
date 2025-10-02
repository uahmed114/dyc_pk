
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { practiceAreasService } from '@/services/practiceAreas/practiceAreasService';
import { lightweightSearch } from '@/services/lawyers/lightweightSearchService';
import { LawyerCard, LawyerProfile } from '@/components/lawyers/lawyer-card';
import { getIcon } from '@/utils/practice-area-icons';
import { getCommonIssues } from '@/data/common-legal-issues';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PracticeAreaDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  
  const [practiceArea, setPracticeArea] = useState<any>(null);
  const [lawyers, setLawyers] = useState<LawyerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLawyers, setLoadingLawyers] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lawyerCount, setLawyerCount] = useState(0);

  useEffect(() => {
    const loadPracticeAreaAndLawyers = async () => {
      if (!slug) {
        setError('Practice area not found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        // Load practice area details
        const areaData = await practiceAreasService.fetchPracticeAreaBySlug(slug);
        
        if (!areaData) {
          setError('Practice area not found');
          setLoading(false);
          return;
        }

        setPracticeArea(areaData);
        setLoading(false);

        // Load lawyers for this practice area
        setLoadingLawyers(true);
        
        // Search using practice area names for bio-extracted data
        const searchResult = await lightweightSearch();

        setLawyers(searchResult.data || []);
        setLawyerCount(searchResult.count || 0);
        setLoadingLawyers(false);

      } catch (err) {
        console.error('Failed to load practice area or lawyers:', err);
        setError('Failed to load practice area information');
        setLoading(false);
        setLoadingLawyers(false);
      }
    };

    loadPracticeAreaAndLawyers();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow">
          <div className="container py-12">
            <div className="flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading practice area...</span>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !practiceArea) {
    return (
      <div className="min-h-screen flex flex-col">
        <MainNav />
        <main className="flex-grow">
          <div className="container py-12">
            <div className="text-center">
              <h1 className="text-2xl font-bold mb-4">Practice Area Not Found</h1>
              <p className="text-gray-600 mb-6">{error || 'The requested practice area could not be found.'}</p>
              <Button onClick={() => navigate('/practice-areas')}>
                Browse All Practice Areas
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const IconComponent = getIcon(practiceArea.name);
  const commonIssues = getCommonIssues(practiceArea.name);

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <div className="flex items-start mb-6">
              <div className="bg-white/10 p-4 rounded-full mr-6">
                <IconComponent className="h-8 w-8 text-white" />
              </div>
              <div>
                <PageHeader 
                  title={practiceArea.name} 
                  description={practiceArea.description || `Find experienced ${practiceArea.name.toLowerCase()} attorneys`}
                  className="text-white"
                  variant="dark"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <section className="py-12 bg-gray-50">
          <div className="container">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Main Content */}
              <div className="lg:col-span-2">
                <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
                  <h2 className="text-xl font-bold mb-4">About {practiceArea.name}</h2>
                  <p className="text-gray-600 mb-6">
                    {practiceArea.description || 
                     `${practiceArea.name} encompasses a wide range of legal issues and requires specialized knowledge and experience. Our attorneys are well-versed in this area of law and can provide expert guidance for your legal needs.`}
                  </p>
                  
                  <h3 className="font-semibold text-lg mb-3">Common Legal Issues:</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {commonIssues.map((issue, index) => (
                      <div key={index} className="flex items-center p-2 border rounded">
                        <span className="w-2 h-2 bg-brand-600 rounded-full mr-3"></span>
                        <span className="text-sm">{issue}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Lawyers Section */}
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold">
                      {practiceArea.name} Attorneys
                      {lawyerCount > 0 && <span className="text-gray-500 font-normal ml-2">({lawyerCount} found)</span>}
                    </h2>
                  </div>

                  {loadingLawyers ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      <span>Loading attorneys...</span>
                    </div>
                  ) : lawyers.length > 0 ? (
                    <div className="space-y-4">
                      {lawyers.map((lawyer) => (
                        <LawyerCard key={lawyer.id} lawyer={lawyer} />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600 mb-4">
                        No attorneys found for this practice area at the moment.
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => navigate('/find-lawyers')}
                      >
                        Browse All Attorneys
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-lg shadow-sm">
                  <h3 className="font-bold text-lg mb-4">Need Legal Help?</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Connect with qualified {practiceArea.name.toLowerCase()} attorneys in your area.
                  </p>
                  <Button 
                    className="w-full mb-3"
                    onClick={() => navigate(`/find-lawyers?issue=${encodeURIComponent(practiceArea.name)}`)}
                  >
                    Find Attorneys
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/practice-areas')}
                  >
                    All Practice Areas
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default PracticeAreaDetail;
