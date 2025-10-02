import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDirectorySearch } from '@/hooks/use-directory-search';
import { SearchResults } from '@/components/lawyers/search-results';
import { SimpleSearchForm } from '@/components/lawyers/simple-search-form';
import { MetaTags } from '@/components/seo/MetaTags';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import MainNav from '@/components/navigation/main-nav';
import Footer from '@/components/footer';

const FindLawyers = () => {
  const [searchParams] = useSearchParams();
  const urlIssue = searchParams.get('issue') || '';
  const urlLocation = searchParams.get('location') || '';

  const {
    lawyers,
    practiceAreas,
    isLoading,
    totalCount,
    searchFilters,
    updateFilters,
    loadMore,
    hasMore,
    currentPage,
    totalPages,
    changePage
  } = useDirectorySearch(urlIssue, urlLocation);

  const handleSearchSubmit = (searchData: { searchTerm: string; locationTerm: string }) => {
    updateFilters({
      searchTerm: searchData.searchTerm,
      locationTerm: searchData.locationTerm,
      offset: 0
    });
  };

  return (
    <>
      <MetaTags 
        title="Find Qualified Lawyers Near You | Drop Your Case"
        description="Search our directory of verified lawyers by practice area, location, and experience. Find the right legal representation for your case."
        canonical="/find-lawyers"
      />
      
      <div className="min-h-screen flex flex-col">
        <MainNav />
        
        <main className="flex-grow bg-gradient-subtle">
          <div className="container mx-auto px-4 py-8">
            <Breadcrumbs />
            
            {/* Hero Section */}
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-foreground mb-4">
                Find the Right Lawyer for Your Case
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                Search our directory of verified attorneys by practice area, location, and experience. 
                Connect with qualified legal professionals who can help with your specific needs.
              </p>
              
              {/* Search Form */}
              <div className="max-w-4xl mx-auto mb-8">
                <SimpleSearchForm
                  onSubmit={handleSearchSubmit}
                  initialSearchTerm={searchFilters.searchTerm || ''}
                  initialLocationTerm={searchFilters.locationTerm || ''}
                />
              </div>
            </div>
            
            <div className="flex flex-col lg:flex-row gap-6">
              <aside className="w-full lg:w-1/4">
                <div className="bg-card rounded-lg shadow-sm border p-4">
                  <h2 className="text-lg font-semibold mb-4 text-foreground">Filter by Practice Area</h2>
                  
                  {practiceAreas.length > 0 ? (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {practiceAreas.map((area) => (
                        <label key={area.id} className="flex items-center space-x-2 cursor-pointer hover:bg-muted/50 p-2 rounded">
                          <input
                            type="checkbox"
                            checked={searchFilters.practiceAreaIds?.includes(area.id) || false}
                            onChange={(e) => {
                              const currentIds = searchFilters.practiceAreaIds || [];
                              const newIds = e.target.checked
                                ? [...currentIds, area.id]
                                : currentIds.filter(id => id !== area.id);
                              updateFilters({ practiceAreaIds: newIds, offset: 0 });
                            }}
                            className="rounded border-input"
                          />
                          <span className="text-sm flex-1">{area.name}</span>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                            {area.count || area.lawyerCount || 0}
                          </span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      Loading practice areas...
                    </div>
                  )}
                  
                  {/* Clear Filters */}
                  {(searchFilters.practiceAreaIds?.length || 0) > 0 && (
                    <button
                      onClick={() => updateFilters({ practiceAreaIds: [], offset: 0 })}
                      className="mt-4 text-sm text-primary hover:text-primary/80 underline"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              </aside>
              
              <main className="flex-1">
                <SearchResults 
                  lawyers={lawyers}
                  isLoading={isLoading}
                  hasMore={hasMore}
                  onLoadMore={loadMore}
                  sortOption={searchFilters.sortBy || 'rating'}
                  onSortChange={(sort) => updateFilters({ sortBy: sort, offset: 0 })}
                  totalCount={totalCount}
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={changePage}
                />
              </main>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default FindLawyers;