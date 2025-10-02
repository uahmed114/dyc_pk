
import React from 'react';
import { useLocation } from 'react-router-dom';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';
import { PageHeader } from '@/components/ui/page-header';
import { LawyerSearchForm } from '@/components/lawyers/lawyer-search-form';
import { SecureSearchResults } from '@/components/lawyers/secure-search-results';
import { useSecureSearch } from '@/hooks/use-secure-search';

const SearchPage = () => {
  const location = useLocation();
  const queryParam = new URLSearchParams(location.search).get('q') || '';
  
  const {
    lawyers,
    isLoading,
    searchFilters,
    validationErrors,
    updateFilters
  } = useSecureSearch({ searchTerm: queryParam });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Search is automatically triggered by the hook when searchFilters change
  };

  const handleSearchTermChange = (value: string) => {
    updateFilters({ searchTerm: value, offset: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <MainNav />
      
      <main className="flex-grow bg-gray-50 pb-12">
        <div className="bg-brand-700 text-white py-8">
          <div className="container">
            <PageHeader 
              title={searchFilters.searchTerm ? `Search Results: ${searchFilters.searchTerm}` : 'Find a Lawyer'} 
              description="Find lawyers, practice areas, and legal resources"
              className="text-white mb-6"
              variant="dark"
            />
            
            <LawyerSearchForm
              searchTerm={searchFilters.searchTerm || ''}
              onSearchTermChange={handleSearchTermChange}
              onSubmit={handleSearch}
              showLocation={false}
            />
          </div>
        </div>
        
        <div className="container mt-8">
          <SecureSearchResults 
            isLoading={isLoading}
            lawyers={lawyers}
            validationErrors={validationErrors}
          />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default SearchPage;
