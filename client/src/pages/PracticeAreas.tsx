
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { 
  practiceAreasService, 
  PracticeArea, 
  PaginationResult 
} from '@/services/practiceAreas/practiceAreasService';
import { PaginationControls } from '@/components/pagination/pagination-controls';
import { PracticeAreasGrid } from '@/components/practice-areas/practice-areas-grid';

const PAGE_SIZE = 9; // Number of items per page

const PracticeAreas = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const currentPage = parseInt(searchParams.get('page') || '1');
  
  const [paginatedAreas, setPaginatedAreas] = useState<PaginationResult<PracticeArea> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadPracticeAreas = async () => {
      try {
        setLoading(true);
        const data = await practiceAreasService.fetchPracticeAreasWithPagination(currentPage, PAGE_SIZE);
        setPaginatedAreas(data);
      } catch (err) {
        console.error('Failed to load practice areas:', err);
        setError('Failed to load practice areas. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    loadPracticeAreas();
  }, [currentPage]);

  const handlePageChange = (page: number) => {
    setSearchParams({ page: page.toString() });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow">
        <div className="bg-brand-700 text-white py-12">
          <div className="container">
            <PageHeader 
              title="Practice Areas" 
              description="Browse legal specialties and find attorneys with expertise in your specific needs"
              className="text-white"
              variant="dark"
            />
          </div>
        </div>
        
        <section className="py-12 bg-gray-50">
          <div className="container">
            {loading ? (
              <div className="text-center py-8">
                <p className="text-lg text-gray-600">Loading practice areas...</p>
              </div>
            ) : error ? (
              <div className="text-center py-8">
                <p className="text-lg text-gray-600">{error}</p>
              </div>
            ) : (
              <>
                {paginatedAreas && (
                  <>
                    <PracticeAreasGrid areas={paginatedAreas.data} />
                    <PaginationControls 
                      currentPage={paginatedAreas.page}
                      totalPages={paginatedAreas.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </section>
      </main>
      
      <Footer />
    </div>
  );
};

export default PracticeAreas;
