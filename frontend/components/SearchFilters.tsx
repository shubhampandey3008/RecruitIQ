'use client';

import { useState } from 'react';
import { SearchFilters as SearchFiltersType } from '@/lib/api';

interface SearchFiltersProps {
  onSearch: (filters: SearchFiltersType) => void;
  loading: boolean;
}

export default function SearchFilters({ onSearch, loading }: SearchFiltersProps) {
  const [filters, setFilters] = useState<SearchFiltersType>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleWorkAvailabilityChange = (value: string, checked: boolean) => {
    setFilters(prev => {
      const newAvailability = prev.work_availability || [];
      if (checked) {
        return {
          ...prev,
          work_availability: [...newAvailability, value]
        };
      } else {
        return {
          ...prev,
          work_availability: newAvailability.filter(item => item !== value)
        };
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-800">Search Candidates</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Job Title */}
        <div>
          <label htmlFor="job_title" className="block text-sm font-medium text-gray-700 mb-1">
            Job Title
          </label>
          <input
            type="text"
            id="job_title"
            placeholder="e.g., Web Developer, Mobile App Developer"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={filters.job_title || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, job_title: e.target.value }))}
          />
        </div>

        {/* Job Description/Skills */}
        <div>
          <label htmlFor="job_description_skills" className="block text-sm font-medium text-gray-700 mb-1">
            Required Skills/Job Description
          </label>
          <input
            type="text"
            id="job_description_skills"
            placeholder="e.g., React, JavaScript, Docker, PostgreSQL"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={filters.job_description_skills || ''}
            onChange={(e) => setFilters(prev => ({ ...prev, job_description_skills: e.target.value }))}
          />
        </div>

        {/* Years of Experience */}
        <div>
          <label htmlFor="min_years_experience" className="block text-sm font-medium text-gray-700 mb-1">
            Minimum Years of Experience
          </label>
          <input
            type="number"
            id="min_years_experience"
            min="0"
            placeholder="e.g., 3"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={filters.min_years_experience || ''}
            onChange={(e) => setFilters(prev => ({ 
              ...prev, 
              min_years_experience: e.target.value ? parseInt(e.target.value) : undefined 
            }))}
          />
        </div>

        {/* Work Availability */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Work Availability
          </label>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                checked={filters.work_availability?.includes('full-time') || false}
                onChange={(e) => handleWorkAvailabilityChange('full-time', e.target.checked)}
              />
              <span className="ml-2 text-sm text-gray-700">Full-time</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                checked={filters.work_availability?.includes('part-time') || false}
                onChange={(e) => handleWorkAvailabilityChange('part-time', e.target.checked)}
              />
              <span className="ml-2 text-sm text-gray-700">Part-time</span>
            </label>
          </div>
        </div>

        {/* Salary Range */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="salary_range_min" className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Salary ($)
            </label>
            <input
              type="number"
              id="salary_range_min"
              min="0"
              placeholder="e.g., 50000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.salary_range_min || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                salary_range_min: e.target.value ? parseFloat(e.target.value) : undefined 
              }))}
            />
          </div>
          <div>
            <label htmlFor="salary_range_max" className="block text-sm font-medium text-gray-700 mb-1">
              Maximum Salary ($)
            </label>
            <input
              type="number"
              id="salary_range_max"
              min="0"
              placeholder="e.g., 120000"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.salary_range_max || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                salary_range_max: e.target.value ? parseFloat(e.target.value) : undefined 
              }))}
            />
          </div>
        </div>

        {/* Search Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 text-white py-2 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Searching...' : 'Search Candidates'}
        </button>
      </form>
    </div>
  );
}
