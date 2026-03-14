import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getJobDetails } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion } from 'framer-motion';
import {
    FaMapMarkerAlt,
    FaBriefcase,
    FaDollarSign,
    FaExternalLinkAlt,
    FaBuilding,
    FaArrowLeft,
    FaRegClock,
    FaTags
} from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { resolveApplyUrl } from '../components/ApplyButton';

export default function JobDetailsPage() {
    const { id } = useParams();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const data = await getJobDetails(id);
                setJob(data);
            } catch (error) {
                console.error("Error fetching job details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    if (loading) return (
        <div className="min-h-screen pt-24 flex justify-center">
            <LoadingSpinner />
        </div>
    );

    if (!job) return (
        <div className="min-h-screen pt-24 text-center">
            <h2 className="text-2xl font-bold text-gray-700">Job not found</h2>
            <Link to="/" className="text-primary-600 hover:underline mt-4 inline-block">Return Home</Link>
        </div>
    );

    const applyUrl = resolveApplyUrl(job);

    return (
        <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-6"
                >
                    <Link
                        to="/"
                        className="inline-flex items-center text-gray-600 hover:text-primary-600 transition-colors"
                    >
                        <FaArrowLeft className="mr-2" />
                        Back to Search
                    </Link>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-xl overflow-hidden"
                >
                    {/* Header Banner */}
                    <div className="h-32 bg-gradient-to-r from-primary-600 to-secondary-600 relative">
                        <div className="absolute -bottom-10 left-8">
                            <div className="w-20 h-20 bg-white rounded-xl shadow-lg flex items-center justify-center p-2">
                                <FaBuilding className="text-4xl text-primary-500" />
                            </div>
                        </div>
                    </div>

                    <div className="pt-12 px-8 pb-8">
                        <div className="flex justify-between items-start flex-wrap gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
                                <p className="text-xl text-primary-600 font-medium mb-4 flex items-center">
                                    {job.company}
                                    {job.source && (
                                        <span className="ml-3 text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">
                                            via {job.source}
                                        </span>
                                    )}
                                </p>
                            </div>

                            {applyUrl && (
                                <motion.a
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    href={applyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all flex items-center"
                                >
                                    Apply Now <FaExternalLinkAlt className="ml-2" />
                                </motion.a>
                            )}
                        </div>

                        {/* Job Metadata Tiles */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                            <div className="bg-gray-50 p-4 rounded-xl flex items-center space-x-3">
                                <div className="p-3 bg-primary-100 rounded-lg text-primary-600">
                                    <FaMapMarkerAlt className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Location</p>
                                    <p className="font-semibold text-gray-800">{job.location || 'Remote/Unspecified'}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-xl flex items-center space-x-3">
                                <div className="p-3 bg-green-100 rounded-lg text-green-600">
                                    <FaDollarSign className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Salary</p>
                                    <p className="font-semibold text-gray-800">
                                        {job.salary_min ? `${job.salary_min.toLocaleString()} - ${job.salary_max?.toLocaleString()}` : 'Not Disclosed'}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-gray-50 p-4 rounded-xl flex items-center space-x-3">
                                <div className="p-3 bg-purple-100 rounded-lg text-purple-600">
                                    <FaBriefcase className="text-xl" />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Job Type</p>
                                    <p className="font-semibold text-gray-800">{job.job_type || 'Full Time'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="mt-10">
                            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                                <span className="w-2 h-8 bg-primary-500 rounded-full mr-3"></span>
                                Job Description
                            </h3>
                            <div className="prose max-w-none text-gray-600 leading-relaxed whitespace-pre-wrap">
                                {job.description}
                            </div>
                        </div>

                        {/* Skills */}
                        {job.skills && job.skills.length > 0 && (
                            <div className="mt-10">
                                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                                    <FaTags className="text-primary-500 mr-3" />
                                    Required Skills
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    {job.skills.map((skill, index) => (
                                        <span
                                            key={index}
                                            className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 rounded-lg font-medium border border-gray-200"
                                        >
                                            {skill}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Footer Info */}
                        <div className="mt-12 pt-6 border-t border-gray-100 text-sm text-gray-500 flex items-center">
                            <FaRegClock className="mr-2" />
                            Posted {job.created_at ? formatDistanceToNow(new Date(job.created_at)) + ' ago' : 'recently'}
                            <span className="mx-2">•</span>
                            Job ID: {job.external_id || job._id}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
