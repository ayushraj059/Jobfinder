// frontend/src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SearchBar from '../components/SearchBar';
import JobList from '../components/JobList';
import Filters from '../components/Filters';
import ResumeUploader from '../components/ResumeUploader';
import LoadingSpinner from '../components/LoadingSpinner';
import { searchJobs, getRecommendations } from '../services/api';
import toast from 'react-hot-toast';
import {
    FaRobot,
    FaSearch,
    FaChartBar,
    FaArrowRight,
    FaStar,
    FaRocket,
    FaBrain,
    FaBriefcase,
    FaFilter
} from 'react-icons/fa';

export default function HomePage() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('search');
    const [filters, setFilters] = useState({
        location: '',
        skills: [],
        salaryMin: '',
        salaryMax: '',
    });
    const [useRecommendations, setUseRecommendations] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [recommendationMessage, setRecommendationMessage] = useState('');

    // Load initial jobs when component mounts
    useEffect(() => {
        loadInitialJobs();
    }, []);

    const loadInitialJobs = async () => {
        setLoading(true);
        try {
            const response = await searchJobs('software developer', '', []);
            setJobs(response.jobs);
            setRecommendationMessage('Showing popular tech jobs. Upload your resume for personalized matches!');
        } catch (error) {
            console.error('Error loading initial jobs:', error);
            toast.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async (query) => {
        setSearchQuery(query);
        setLoading(true);
        setActiveTab('results');
        setUseRecommendations(false);
        try {
            const response = await searchJobs(
                query,
                filters.location,
                filters.skills,
                filters.salaryMin ? parseFloat(filters.salaryMin) : null,
                filters.salaryMax ? parseFloat(filters.salaryMax) : null
            );
            setJobs(response.jobs);
            if (response.jobs.length === 0) {
                setRecommendationMessage('No jobs found. Try different keywords or upload your resume.');
                toast.error('No jobs found');
            } else {
                setRecommendationMessage(`Found ${response.jobs.length} jobs matching "${query}"`);
                toast.success(`Found ${response.jobs.length} jobs`);
            }
        } catch (error) {
            console.error('Search error:', error);
            toast.error('Search failed');
        } finally {
            setLoading(false);
        }
    };

    const handleGetRecommendations = async () => {
        // Use skills from user profile or filters
        const skillsToUse = userProfile?.skills || filters.skills;

        if (skillsToUse.length === 0) {
            toast.error('Please add skills or upload your resume for recommendations');
            return;
        }

        setLoading(true);
        setUseRecommendations(true);
        setActiveTab('results');
        try {
            const response = await getRecommendations(
                skillsToUse,
                userProfile?.location || filters.location || null,
                filters.salaryMin ? parseFloat(filters.salaryMin) : null,
                filters.salaryMax ? parseFloat(filters.salaryMax) : null
            );

            if (response.recommendations && response.recommendations.length > 0) {
                setJobs(response.recommendations);
                setRecommendationMessage(
                    response.analysis?.message ||
                    `Found ${response.recommendations.length} AI-matched jobs based on your skills!`
                );
                toast.success(`Found ${response.recommendations.length} personalized job matches!`);
            } else {
                // If no recommendations, fallback to general search
                const fallbackResponse = await searchJobs('software developer', '', []);
                setJobs(fallbackResponse.jobs);
                setRecommendationMessage('No specific matches found. Showing general tech jobs instead.');
                toast.info('Showing general tech jobs');
            }
        } catch (error) {
            console.error('Recommendations error:', error);
            // Fallback to general search on error
            const fallbackResponse = await searchJobs('software developer', '', []);
            setJobs(fallbackResponse.jobs);
            setRecommendationMessage('Error getting recommendations. Showing general tech jobs.');
        } finally {
            setLoading(false);
        }
    };

    const handleResumeAnalysis = (profile) => {
        setUserProfile(profile);
        setFilters(prev => ({
            ...prev,
            skills: profile.skills,
            location: profile.location
        }));

        // Automatically trigger job search with resume skills
        setTimeout(() => {
            handleGetRecommendations();
        }, 500);

        toast.success('Profile loaded from resume! Finding matching jobs...');
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
    };

    return (
        <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 min-h-screen">
            {/* Hero Section */}
            <div className="max-w-7xl mx-auto mb-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center"
                >
                    <motion.div
                        animate={{
                            scale: [1, 1.1, 1],
                            rotate: [0, 5, -5, 0]
                        }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="inline-block p-4 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-2xl mb-6 shadow-lg"
                    >
                        <FaBrain className="text-white text-4xl" />
                    </motion.div>

                    <h1 className="text-5xl md:text-6xl font-display font-bold mb-4">
                        <span className="bg-gradient-to-r from-primary-600 via-secondary-600 to-accent-600 bg-clip-text text-transparent">
                            Smart JobFinder
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
                        Upload your resume and let AI find the perfect job matches for you.
                        Get personalized recommendations based on your skills and experience.
                    </p>

                    {/* Feature Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-8">
                        {[
                            { icon: FaRobot, title: 'AI Analysis', desc: 'Smart resume parsing', color: 'from-primary-500 to-secondary-500' },
                            { icon: FaStar, title: 'Perfect Match', desc: 'Skill-based matching', color: 'from-secondary-500 to-accent-500' },
                            { icon: FaRocket, title: 'Quick Apply', desc: 'One-click applications', color: 'from-accent-500 to-primary-500' },
                        ].map((feature, index) => (
                            <motion.div
                                key={feature.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100"
                            >
                                <div className={`inline-block p-3 bg-gradient-to-r ${feature.color} rounded-lg mb-4`}>
                                    <feature.icon className="text-white text-2xl" />
                                </div>
                                <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                                <p className="text-gray-600 text-sm">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Sidebar - Resume Uploader */}
                    <div className="lg:col-span-4">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="sticky top-24"
                        >
                            <ResumeUploader onAnalysisComplete={handleResumeAnalysis} />

                            {/* Quick Stats */}
                            {userProfile && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-6 bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-100"
                                >
                                    <h4 className="font-semibold text-gray-700 mb-4 flex items-center space-x-2">
                                        <FaChartBar className="text-primary-500" />
                                        <span>Profile Summary</span>
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Skills Detected</span>
                                            <span className="font-bold text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
                                                {userProfile.skills.length}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Experience</span>
                                            <span className="font-bold text-secondary-600 bg-secondary-50 px-3 py-1 rounded-full">
                                                {userProfile.experience.length} years
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-gray-600">Match Score</span>
                                            <span className="font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
                                                {userProfile.skillMatch?.technical || 85}%
                                            </span>
                                        </div>
                                    </div>

                                    {/* Quick Action */}
                                    <button
                                        onClick={handleGetRecommendations}
                                        className="w-full mt-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow flex items-center justify-center space-x-2"
                                    >
                                        <FaBriefcase />
                                        <span>Find Jobs with Your Skills</span>
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>

                    {/* Right Side - Search & Results */}
                    <div className="lg:col-span-8">
                        {/* Tabs */}
                        <div className="flex space-x-4 mb-6">
                            {[
                                { id: 'search', label: 'Search Jobs', icon: FaSearch },
                                { id: 'results', label: 'Results', icon: FaChartBar },
                            ].map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <motion.button
                                        key={tab.id}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${isActive
                                                ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg'
                                                : 'bg-white/80 backdrop-blur-sm text-gray-600 hover:shadow-md border border-gray-200'
                                            }`}
                                    >
                                        <Icon className={isActive ? 'text-white' : 'text-gray-500'} />
                                        <span>{tab.label}</span>
                                        {isActive && tab.id === 'results' && jobs.length > 0 && (
                                            <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                                                {jobs.length}
                                            </span>
                                        )}
                                    </motion.button>
                                );
                            })}
                        </div>

                        <AnimatePresence mode="wait">
                            {activeTab === 'search' && (
                                <motion.div
                                    key="search"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-6 border border-gray-100"
                                >
                                    <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                                        Find Your Dream Job
                                    </h3>
                                    <SearchBar onSearch={handleSearch} />

                                    <div className="mt-6">
                                        <Filters
                                            filters={filters}
                                            onFilterChange={handleFilterChange}
                                            onGetRecommendations={handleGetRecommendations}
                                            useRecommendations={useRecommendations}
                                            userProfile={userProfile}
                                        />
                                    </div>

                                    {/* Quick Actions */}
                                    <div className="mt-6 pt-6 border-t border-gray-200">
                                        <p className="text-sm text-gray-600 mb-3 flex items-center space-x-2">
                                            <FaFilter className="text-primary-500" />
                                            <span>Popular searches:</span>
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                'Python Developer',
                                                'Data Scientist',
                                                'Frontend Engineer',
                                                'DevOps',
                                                'Machine Learning',
                                                'React Developer',
                                                'Full Stack'
                                            ].map((term) => (
                                                <motion.button
                                                    key={term}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleSearch(term)}
                                                    className="px-4 py-2 bg-gradient-to-r from-primary-50 to-secondary-50 text-primary-700 rounded-full text-sm font-medium hover:shadow-md transition-shadow border border-primary-100"
                                                >
                                                    {term}
                                                </motion.button>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === 'results' && (
                                <motion.div
                                    key="results"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                >
                                    {/* Results Header */}
                                    {!loading && jobs.length > 0 && (
                                        <div className="mb-4 flex justify-between items-center bg-white/80 backdrop-blur-sm p-4 rounded-lg shadow-sm border border-gray-100">
                                            <div className="flex items-center space-x-3">
                                                {useRecommendations ? (
                                                    <FaRobot className="text-secondary-500 text-xl" />
                                                ) : (
                                                    <FaSearch className="text-primary-500 text-xl" />
                                                )}
                                                <p className="text-gray-700">
                                                    {recommendationMessage || (
                                                        useRecommendations
                                                            ? `Found ${jobs.length} AI-matched jobs based on your skills`
                                                            : `Found ${jobs.length} jobs`
                                                    )}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => setActiveTab('search')}
                                                className="text-primary-600 hover:text-primary-700 flex items-center space-x-1 text-sm font-medium bg-primary-50 px-3 py-1 rounded-full"
                                            >
                                                <span>New Search</span>
                                                <FaArrowRight size={12} />
                                            </button>
                                        </div>
                                    )}

                                    {/* Loading State */}
                                    {loading ? (
                                        <div className="flex flex-col items-center justify-center h-64 bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-gray-100">
                                            <LoadingSpinner />
                                            <p className="mt-4 text-gray-600">
                                                {useRecommendations
                                                    ? 'Finding the best matches for your skills...'
                                                    : 'Searching for jobs...'}
                                            </p>
                                        </div>
                                    ) : (
                                        <>
                                            {/* Job List */}
                                            {jobs.length > 0 ? (
                                                <JobList jobs={jobs} />
                                            ) : (
                                                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-12 text-center border border-gray-100">
                                                    <div className="inline-block p-4 bg-gradient-to-r from-primary-100 to-secondary-100 rounded-full mb-4">
                                                        <FaBriefcase className="text-4xl text-primary-500" />
                                                    </div>
                                                    <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                                        No Jobs Found
                                                    </h3>
                                                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                                                        {useRecommendations
                                                            ? "We couldn't find jobs matching your exact skills. Try adding more skills or browse general tech jobs below."
                                                            : "Try adjusting your search criteria or upload your resume for better matches."}
                                                    </p>

                                                    {/* Suggested Actions */}
                                                    <div className="flex flex-wrap justify-center gap-3">
                                                        {!useRecommendations && userProfile && (
                                                            <button
                                                                onClick={handleGetRecommendations}
                                                                className="px-6 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg font-medium hover:shadow-lg transition-shadow flex items-center space-x-2"
                                                            >
                                                                <FaRobot />
                                                                <span>Try AI Recommendations</span>
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => setActiveTab('search')}
                                                            className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                                                        >
                                                            Modify Search
                                                        </button>
                                                        <button
                                                            onClick={loadInitialJobs}
                                                            className="px-6 py-2 bg-gray-100 rounded-lg font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                                                        >
                                                            Browse All Jobs
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
