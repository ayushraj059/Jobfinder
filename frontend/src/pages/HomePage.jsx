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
    FaBrain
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

    const handleSearch = async (query) => {
        setSearchQuery(query);
        setLoading(true);
        setActiveTab('results');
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
                toast.success('No jobs found. Try different keywords.');
            } else {
                toast.success(`Found ${response.jobs.length} jobs`);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGetRecommendations = async () => {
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
            setJobs(response.recommendations);
            toast.success(`Found ${response.recommendations.length} AI-matched jobs for you!`);
        } catch (error) {
            console.error('Recommendations error:', error);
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
        toast.success('Profile loaded from resume!');
    };

    return (
        <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            {/* Hero Section */}
            <div className="max-w-7xl mx-auto mb-12">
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
                        className="inline-block p-3 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full mb-6"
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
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
                                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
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
                                    className="mt-6 bg-white rounded-xl p-4 shadow-lg"
                                >
                                    <h4 className="font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                                        <FaChartBar className="text-primary-500" />
                                        <span>Profile Summary</span>
                                    </h4>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Skills</span>
                                            <span className="font-semibold text-primary-600">{userProfile.skills.length}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Experience</span>
                                            <span className="font-semibold text-primary-600">{userProfile.experience.length} years</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Match Score</span>
                                            <span className="font-semibold text-green-600">{userProfile.skillMatch.technical}%</span>
                                        </div>
                                    </div>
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
                                return (
                                    <motion.button
                                        key={tab.id}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === tab.id
                                                ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg'
                                                : 'bg-white text-gray-600 hover:shadow-md'
                                            }`}
                                    >
                                        <Icon />
                                        <span>{tab.label}</span>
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
                                    className="bg-white rounded-2xl shadow-xl p-6"
                                >
                                    <h3 className="text-xl font-bold mb-6 bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                                        Find Your Dream Job
                                    </h3>
                                    <SearchBar onSearch={handleSearch} />

                                    <div className="mt-6">
                                        <Filters
                                            filters={filters}
                                            onFilterChange={setFilters}
                                            onGetRecommendations={handleGetRecommendations}
                                            useRecommendations={useRecommendations}
                                            userProfile={userProfile}
                                        />
                                    </div>

                                    {/* Quick Actions */}
                                    <div className="mt-6 pt-6 border-t border-gray-200">
                                        <p className="text-sm text-gray-600 mb-3">Popular searches:</p>
                                        <div className="flex flex-wrap gap-2">
                                            {['Python Developer', 'Data Scientist', 'Frontend Engineer', 'DevOps', 'Machine Learning'].map((term) => (
                                                <motion.button
                                                    key={term}
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleSearch(term)}
                                                    className="px-4 py-2 bg-gradient-to-r from-primary-50 to-secondary-50 text-primary-700 rounded-full text-sm font-medium hover:shadow-md transition-shadow"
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
                                    {loading ? (
                                        <div className="flex flex-col items-center justify-center h-64 bg-white rounded-2xl shadow-xl p-8">
                                            <LoadingSpinner />
                                            <p className="mt-4 text-gray-600">Finding the best matches for you...</p>
                                        </div>
                                    ) : (
                                        <>
                                            {jobs.length > 0 && (
                                                <div className="mb-4 flex justify-between items-center">
                                                    <p className="text-sm text-gray-600">
                                                        Found <span className="font-bold text-primary-600">{jobs.length}</span> jobs
                                                        {useRecommendations && ' based on AI matching'}
                                                    </p>
                                                    <button
                                                        onClick={() => setActiveTab('search')}
                                                        className="text-primary-600 hover:text-primary-700 flex items-center space-x-1 text-sm font-medium"
                                                    >
                                                        <span>New Search</span>
                                                        <FaArrowRight />
                                                    </button>
                                                </div>
                                            )}
                                            <JobList jobs={jobs} />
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
