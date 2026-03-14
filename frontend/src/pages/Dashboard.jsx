// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FiBriefcase,
    FiUsers,
    FiEye,
    FiHeart,
    FiTrendingUp,
    FiClock,
    FiMapPin,
    FiDollarSign
} from 'react-icons/fi';
import StatCard from '../components/StatCard';
import JobCard from '../components/JobCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { getRecommendations, getSearchHistory } from '../api';

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState([]);
    const [recentJobs, setRecentJobs] = useState([]);
    const [recommendedJobs, setRecommendedJobs] = useState([]);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // Fetch recommendations (using default skills for now)
            const recommendations = await getRecommendations({
                skills: ['React', 'JavaScript', 'Frontend', 'Web Development'],
                preferred_location: 'Remote'
            });

            // You might want to fetch stats from a real endpoint or keep them mocked for now
            // as the backend doesn't seem to have a specific 'stats' endpoint yet.

            setStats([
                { label: 'Job Views', value: '1,234', change: '+12.5%', icon: FiEye, color: 'from-blue-500 to-indigo-500' },
                { label: 'Applications', value: '28', change: '+23.1%', icon: FiBriefcase, color: 'from-green-500 to-emerald-500' },
                { label: 'Profile Views', value: '456', change: '+8.2%', icon: FiUsers, color: 'from-purple-500 to-pink-500' },
                { label: 'Saved Jobs', value: '12', change: '+5.7%', icon: FiHeart, color: 'from-orange-500 to-red-500' },
            ]);

            if (recommendations.success) {
                setRecommendedJobs(recommendations.recommendations.slice(0, 4));
                setRecentJobs(recommendations.recommendations.slice(4, 7)); // Using some recs as "recent" for now
            }

        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <LoadingSpinner />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
        >
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-primary-600 to-accent-600 rounded-2xl p-6 text-white">
                <h1 className="text-2xl font-bold mb-2">Welcome back, John! 👋</h1>
                <p className="text-white/90">Here's what's happening with your job search today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <StatCard key={stat.label} stat={stat} index={index} />
                ))}
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-xl shadow-soft p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Recommendations</h2>
                        <div className="space-y-4">
                            {recentJobs.map((job, index) => (
                                <div key={job.external_id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-primary-100 to-accent-100 rounded-lg flex items-center justify-center">
                                            <FiBriefcase className="text-primary-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">{job.title}</p>
                                            <p className="text-sm text-gray-500">{job.company}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-medium text-gray-900">
                                            {job.salary_min ? `$${job.salary_min.toLocaleString()}` : 'Salary N/A'}
                                        </p>
                                        <p className="text-xs text-gray-500">{job.location}</p>
                                    </div>
                                </div>
                            ))}
                            {recentJobs.length === 0 && (
                                <p className="text-gray-500 text-sm">No recent jobs found.</p>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-soft p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Profile Completion</span>
                                    <span className="font-medium text-gray-900">85%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-gradient-to-r from-primary-500 to-accent-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Application Response</span>
                                    <span className="font-medium text-gray-900">45%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full" style={{ width: '45%' }}></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Interview Rate</span>
                                    <span className="font-medium text-gray-900">30%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div className="bg-gradient-to-r from-yellow-500 to-orange-500 h-2 rounded-full" style={{ width: '30%' }}></div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-200">
                            <h3 className="font-medium text-gray-900 mb-3">Upcoming Interviews</h3>
                            <div className="space-y-3">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                        <FiClock className="text-green-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Technical Interview</p>
                                        <p className="text-xs text-gray-500">Tomorrow, 2:00 PM</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FiClock className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">HR Round</p>
                                        <p className="text-xs text-gray-500">Wednesday, 11:00 AM</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recommended Jobs */}
            <div className="bg-white rounded-xl shadow-soft p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Recommended for You</h2>
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                        View All
                    </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {recommendedJobs.map((job) => (
                        <JobCard key={job.external_id} job={{
                            ...job,
                            id: job.external_id,
                            logo: job.logo || null,
                            matchScore: job.matchScore || Math.floor(Math.random() * 30) + 70 // Mock score if missing
                        }} compact />
                    ))}
                    {recommendedJobs.length === 0 && (
                        <div className="col-span-2 text-center py-4 text-gray-500">
                            No recommendations found.
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default Dashboard;
