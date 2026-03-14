// src/pages/SearchJobs.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiMapPin, FiDollarSign, FiBriefcase, FiFilter, FiX } from 'react-icons/fi';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { searchJobs } from '../api';
import toast from 'react-hot-toast';

const SearchJobs = () => {
    const [loading, setLoading] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        query: '',
        location: '',
        jobType: '',
        salaryMin: '',
        salaryMax: '',
        experience: '',
    });

    // Initial load
    useEffect(() => {
        // Optionally load default jobs
        handleSearch({ preventDefault: () => { } });
    }, []);

    const handleSearch = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        try {
            const result = await searchJobs({
                query: filters.query || 'software engineer', // Default query if empty
                location: filters.location,
                salary_min: filters.salaryMin ? Number(filters.salaryMin) : undefined,
                salary_max: filters.salaryMax ? Number(filters.salaryMax) : undefined,
            });

            if (result.jobs) {
                setJobs(result.jobs);
            } else {
                setJobs([]);
                toast.error('No jobs found');
            }
        } catch (error) {
            console.error('Error searching jobs:', error);
            toast.error('Failed to search jobs');
        } finally {
            setLoading(false);
        }
    };

    const clearFilters = () => {
        setFilters({
            query: '',
            location: '',
            jobType: '',
            salaryMin: '',
            salaryMax: '',
            experience: '',
        });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            {/* Search Header */}
            <div className="bg-white rounded-xl shadow-soft p-6">
                <form onSubmit={handleSearch}>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Job title, keywords, or company"
                                value={filters.query}
                                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>
                        <div className="flex-1 relative">
                            <FiMapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="City, state, or zip code"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-8 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow"
                        >
                            Search Jobs
                        </button>
                    </div>
                </form>

                {/* Filter Toggle */}
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="mt-4 flex items-center space-x-2 text-gray-600 hover:text-primary-600"
                >
                    <FiFilter />
                    <span>Advanced Filters</span>
                </button>

                {/* Advanced Filters */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-gray-200"
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
                                <select
                                    value={filters.jobType}
                                    onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="">All Types</option>
                                    <option value="full-time">Full Time</option>
                                    <option value="part-time">Part Time</option>
                                    <option value="contract">Contract</option>
                                    <option value="remote">Remote</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
                                <select
                                    value={filters.experience}
                                    onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                >
                                    <option value="">Any Experience</option>
                                    <option value="entry">Entry Level</option>
                                    <option value="mid">Mid Level</option>
                                    <option value="senior">Senior Level</option>
                                    <option value="lead">Lead/Manager</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Min Salary</label>
                                <input
                                    type="number"
                                    placeholder="Min Salary"
                                    value={filters.salaryMin}
                                    onChange={(e) => setFilters({ ...filters, salaryMin: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Max Salary</label>
                                <input
                                    type="number"
                                    placeholder="Max Salary"
                                    value={filters.salaryMax}
                                    onChange={(e) => setFilters({ ...filters, salaryMax: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3 mt-4">
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                            >
                                Clear All
                            </button>
                            <button
                                onClick={(e) => handleSearch(e)}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                            >
                                Apply Filters
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Results Header */}
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                    {jobs.length} Jobs Found
                </h2>
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                    <option>Sort by: Relevance</option>
                    <option>Sort by: Date</option>
                    <option>Sort by: Salary</option>
                </select>
            </div>

            {/* Job Listings */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <LoadingSpinner />
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    {jobs.map((job) => (
                        <JobCard key={job.external_id || job._id} job={{
                            ...job,
                            id: job.external_id || job._id,
                            logo: job.logo || null,
                            matchScore: job.matchScore || 0
                        }} />
                    ))}
                    {jobs.length === 0 && !loading && (
                        <div className="text-center py-10 text-gray-500">
                            <FiSearch className="mx-auto text-4xl mb-4 text-gray-300" />
                            <p>No jobs found matching your criteria.</p>
                        </div>
                    )}
                </div>
            )}
        </motion.div>
    );
};

export default SearchJobs;
