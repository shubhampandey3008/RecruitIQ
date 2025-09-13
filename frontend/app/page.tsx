'use client';

import { useState } from 'react';
import { Candidate, SearchFilters, candidateApi } from '@/lib/api';
import SearchFiltersComponent from '@/components/SearchFilters';
import CandidateCard from '@/components/CandidateCard';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

export default function Home() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastSearchFilters, setLastSearchFilters] = useState<SearchFilters>({});
  const pageSize = 10;

  const handleSearch = async (filters: SearchFilters, page = 1) => {
    setLoading(true);
    try {
      const results = await candidateApi.searchCandidates(filters, page, pageSize);
      setCandidates(results);
      setCurrentPage(page);
      setLastSearchFilters(filters);
    } catch (error) {
      console.error('Search error:', error);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1) {
      handleSearch(lastSearchFilters, newPage);
    }
  };

  const hasResults = candidates.length > 0;
  const hasNextPage = candidates.length === pageSize; // Simple check - if we got full page, there might be more

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Job Candidate Selection</h1>
            <p className="mt-2 text-gray-600">
              Find the perfect candidates using AI-powered filtering and similarity search
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Filters */}
        <SearchFiltersComponent onSearch={handleSearch} loading={loading} />

        {/* Results */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Searching candidates...</p>
          </div>
        )}

        {!loading && hasResults && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Search Results ({candidates.length} candidate{candidates.length !== 1 ? 's' : ''})
              </h2>
              
              {/* Pagination Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="h-5 w-5" />
                </button>
                
                <span className="px-3 py-1 text-sm text-gray-700">
                  Page {currentPage}
                </span>
                
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!hasNextPage}
                  className="p-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {candidates.map((candidate) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </div>

            {/* Bottom Pagination */}
            {(currentPage > 1 || hasNextPage) && (
              <div className="flex justify-center mt-8">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Previous
                  </button>
                  
                  <span className="px-4 py-2 text-sm text-gray-700">
                    Page {currentPage}
                  </span>
                  
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={!hasNextPage}
                    className="px-4 py-2 rounded-md border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {!loading && !hasResults && candidates.length === 0 && (
          <div className="text-center py-12">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No candidates found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search filters or search for different criteria.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
