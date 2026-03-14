// src/pages/JobDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiGlobe } from 'react-icons/fi';
import LoadingSpinner from '../components/LoadingSpinner';
import { getJobDetails } from '../api';
import { resolveApplyUrl } from '../components/ApplyButton';

const JobDetails = () => {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchJobDetails();
    }, [id]);

    const fetchJobDetails = async () => {
        setLoading(true);
        try {
            const data = await getJobDetails(id);
            setJob(data);
        } catch (err) {
            console.error('Error details:', err);
            // Fallback for demo if API fails finding specific ID
            setError('Job not found');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="h-96 flex items-center justify-center"><LoadingSpinner /></div>;
    if (error) return <div className="p-6 text-center text-red-500">{error}</div>;
    if (!job) return null;

    const applyUrl = resolveApplyUrl(job);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-4xl mx-auto space-y-6"
        >
            <Link to="/search" className="inline-flex items-center text-gray-600 hover:text-primary-600 transition-colors">
                <FiArrowLeft className="mr-2" /> Back to Search
            </Link>

            <div className="bg-white rounded-xl shadow-soft p-8">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                    <div className="flex items-start gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-accent-100 rounded-xl flex items-center justify-center text-xl font-bold text-primary-600">
                            {job.company ? job.company[0] : 'J'}
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h1>
                            <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm">
                                <span className="font-medium text-lg text-primary-600">{job.company}</span>
                                <span className="flex items-center"><FiMapPin className="mr-1" /> {job.location}</span>
                                <span className="flex items-center"><FiBriefcase className="mr-1" /> {job.job_type}</span>
                            </div>
                        </div>
                    </div>

                    <a
                        href={applyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-8 py-3 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all text-center"
                    >
                        Apply Now
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-gray-100 pt-8">
                    <div className="md:col-span-2 space-y-6">
                        <section>
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Job Description</h2>
                            <div className="prose prose-sm max-w-none text-gray-600">
                                <p>{job.description}</p>
                            </div>
                        </section>

                        <section>
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Required Skills</h2>
                            <div className="flex flex-wrap gap-2">
                                {job.skills && job.skills.map((skill) => (
                                    <span key={skill} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <div className="bg-gray-50 rounded-lg p-6 space-y-4">
                            <h3 className="font-semibold text-gray-900">Job Overview</h3>

                            <div className="flex items-start gap-3">
                                <FiDollarSign className="mt-1 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500 uppercase">Salary</p>
                                    <p className="font-medium text-gray-900">
                                        {job.salary_min ? `$${job.salary_min}` : ''}
                                        {job.salary_max ? ` - $${job.salary_max}` : 'Not specified'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <FiClock className="mt-1 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500 uppercase">Posted Date</p>
                                    <p className="font-medium text-gray-900">
                                        {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'Recently'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <FiGlobe className="mt-1 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500 uppercase">Source</p>
                                    <p className="font-medium text-gray-900 capitalize">{job.source}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default JobDetails;
