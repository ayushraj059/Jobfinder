// frontend/src/components/JobCard.jsx (Updated with skill gap display)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaMapMarkerAlt,
    FaBriefcase,
    FaDollarSign,
    FaExternalLinkAlt,
    FaClock,
    FaBuilding,
    FaStar,
    FaHeart,
    FaShare,
    FaCheckCircle,
    FaTimesCircle,
    FaLightbulb,
    FaChartLine
} from 'react-icons/fa';

export default function JobCard({ job }) {
    const [isLiked, setIsLiked] = useState(false);
    const [showSkillGap, setShowSkillGap] = useState(false);

    const formatSalary = (min, max, currency = 'USD') => {
        if (!min && !max) return 'Not specified';
        if (min && max) return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
        if (min) return `${currency} ${min.toLocaleString()}+`;
        if (max) return `Up to ${currency} ${max.toLocaleString()}`;
    };

    const getMatchColor = (score) => {
        if (score >= 70) return 'from-green-500 to-emerald-500';
        if (score >= 40) return 'from-yellow-500 to-orange-500';
        return 'from-red-500 to-pink-500';
    };

    const getMatchBadge = (score) => {
        if (score >= 70) return 'Excellent Match';
        if (score >= 40) return 'Good Match';
        return 'Potential Match';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
        >
            {/* Gradient Header with Score */}
            <div className={`h-2 bg-gradient-to-r ${getMatchColor(job.relevance_score)}`} />

            <div className="p-6">
                {/* Header with Actions and Score */}
                <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2 flex-wrap gap-2">
                            <h3 className="text-xl font-bold text-gray-900 hover:text-primary-600 transition-colors">
                                <Link to={`/job/${job._id}`}>{job.title}</Link>
                            </h3>
                            {job.relevance_score && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getMatchColor(job.relevance_score)}`}
                                >
                                    <FaChartLine className="mr-1" />
                                    {job.relevance_score}% Match
                                </motion.span>
                            )}
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600">
                            <FaBuilding className="text-primary-500" />
                            <span className="font-medium">{job.company}</span>
                            <span className="text-gray-300">•</span>
                            <span className="text-sm text-gray-500">{getMatchBadge(job.relevance_score)}</span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setIsLiked(!isLiked)}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                        >
                            <FaHeart className={isLiked ? 'text-red-500' : 'text-gray-400'} />
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
                        >
                            <FaShare className="text-gray-400" />
                        </motion.button>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                        <div className="p-2 bg-primary-100 rounded-lg">
                            <FaMapMarkerAlt className="text-primary-600" />
                        </div>
                        <span className="text-sm truncate">{job.location || 'Location not specified'}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <div className="p-2 bg-secondary-100 rounded-lg">
                            <FaBriefcase className="text-secondary-600" />
                        </div>
                        <span className="text-sm">{job.job_type || 'Full Time'}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <div className="p-2 bg-accent-100 rounded-lg">
                            <FaDollarSign className="text-accent-600" />
                        </div>
                        <span className="text-sm">{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <FaClock className="text-purple-600" />
                        </div>
                        <span className="text-sm">
                            {job.created_at ? new Date(job.created_at).toLocaleDateString() : 'Recently'}
                        </span>
                    </div>
                </div>

                {/* Skill Match Section */}
                {(job.matching_skills?.length > 0 || job.missing_skills?.length > 0) && (
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                        <button
                            onClick={() => setShowSkillGap(!showSkillGap)}
                            className="w-full flex items-center justify-between text-left"
                        >
                            <span className="font-semibold text-gray-700 flex items-center space-x-2">
                                <FaLightbulb className="text-yellow-500" />
                                <span>Skill Analysis</span>
                            </span>
                            <span className="text-sm text-primary-600">
                                {showSkillGap ? 'Hide details' : 'Show details'}
                            </span>
                        </button>

                        <AnimatePresence>
                            {showSkillGap && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-3 space-y-3"
                                >
                                    {/* Matching Skills */}
                                    {job.matching_skills?.length > 0 && (
                                        <div>
                                            <p className="text-sm text-green-600 mb-2 flex items-center space-x-1">
                                                <FaCheckCircle />
                                                <span>Your matching skills:</span>
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {job.matching_skills.map((skill, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Missing Skills */}
                                    {job.missing_skills?.length > 0 && (
                                        <div>
                                            <p className="text-sm text-orange-600 mb-2 flex items-center space-x-1">
                                                <FaTimesCircle />
                                                <span>Skills to learn for better match:</span>
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {job.missing_skills.map((skill, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Match Percentage */}
                                    <div className="pt-2">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-600">Skill Match:</span>
                                            <span className="font-semibold text-primary-600">{job.skill_match_percentage}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${job.skill_match_percentage}%` }}
                                                className={`h-2 rounded-full bg-gradient-to-r ${getMatchColor(job.skill_match_percentage)}`}
                                            />
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {/* Description */}
                <p className="text-gray-600 mb-4 line-clamp-2">
                    {job.description || 'No description available'}
                </p>

                {/* Skills */}
                {job.skills && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                        {job.skills.slice(0, 5).map((skill, index) => (
                            <span
                                key={index}
                                className="px-3 py-1 bg-gradient-to-r from-gray-100 to-gray-50 text-gray-700 text-xs rounded-full border border-gray-200"
                            >
                                {skill}
                            </span>
                        ))}
                        {job.skills.length > 5 && (
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                                +{job.skills.length - 5} more
                            </span>
                        )}
                    </div>
                )}

                {/* Footer */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                        <FaStar className="text-yellow-400" />
                        <span className="text-sm text-gray-600">Easy Apply</span>
                    </div>

                    <div className="flex space-x-3">
                        <Link
                            to={`/job/${job._id}`}
                            className="px-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-shadow"
                        >
                            View Details
                        </Link>
                        {job.url && (
                            <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                <FaExternalLinkAlt className="text-gray-600" />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
