import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
    FaExclamationCircle,
    FaCheckCircle
} from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';

export default function JobCard({ job }) {
    const [isLiked, setIsLiked] = React.useState(false);

    const formatSalary = (min, max, currency = 'USD') => {
        if (!min && !max) return 'Not specified';
        if (min && max) return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
        if (min) return `${currency} ${min.toLocaleString()}+`;
        if (max) return `Up to ${currency} ${max.toLocaleString()}`;
    };

    const getMatchColor = (score) => {
        if (score >= 80) return 'from-green-500 to-emerald-500';
        if (score >= 60) return 'from-yellow-500 to-orange-500';
        return 'from-red-500 to-pink-500';
    };

    // Helper for skill match color
    const getSkillMatchColor = (score) => {
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 50) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
        >
            {/* Gradient Header based on Match Score */}
            <div className={`h-1.5 bg-gradient-to-r ${job.relevance_score ? getMatchColor(job.relevance_score) : 'from-primary-500 to-secondary-500'}`} />

            <div className="p-5">
                {/* Header with Actions */}
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="text-lg font-bold text-gray-900 hover:text-primary-600 transition-colors line-clamp-1" title={job.title}>
                                <Link to={`/job/${job._id}`}>{job.title}</Link>
                            </h3>
                            {job.relevance_score !== undefined && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getMatchColor(job.relevance_score)} shadow-sm`}
                                >
                                    {Math.round(job.relevance_score)}% Match
                                </motion.span>
                            )}
                        </div>
                        <div className="flex items-center space-x-2 text-gray-600 text-sm">
                            <FaBuilding className="text-primary-500" />
                            <span className="font-medium truncate max-w-[200px]">{job.company}</span>
                        </div>
                    </div>

                    <div className="flex items-center space-x-1">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setIsLiked(!isLiked)}
                            className="p-1.5 rounded-full hover:bg-gray-50 transition-colors"
                        >
                            <FaHeart className={`text-lg ${isLiked ? 'text-red-500' : 'text-gray-300'}`} />
                        </motion.button>
                    </div>
                </div>

                {/* Skill Match Analysis Section */}
                {job.skill_match_score !== undefined && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div className="flex justify-between items-center mb-2">
                            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Skill Compatability</div>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${getSkillMatchColor(job.skill_match_score)}`}>
                                {Math.round(job.skill_match_score)}% Covered
                            </span>
                        </div>

                        {/* Missing Skills Warning */}
                        {job.missing_skills && job.missing_skills.length > 0 ? (
                            <div className="text-xs">
                                <div className="flex items-center text-red-500 font-medium mb-1">
                                    <FaExclamationCircle className="mr-1" />
                                    <span>Missing Skills:</span>
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {job.missing_skills.slice(0, 3).map((skill, idx) => (
                                        <span key={idx} className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded border border-red-100">
                                            {skill}
                                        </span>
                                    ))}
                                    {job.missing_skills.length > 3 && (
                                        <span className="text-gray-400 pl-1">+{job.missing_skills.length - 3}</span>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-xs text-green-600 flex items-center font-medium">
                                <FaCheckCircle className="mr-1" />
                                <span>All required skills matched!</span>
                            </div>
                        )}
                    </div>
                )}

                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="flex items-center space-x-2 text-gray-600">
                        <FaMapMarkerAlt className="text-primary-500 text-xs" />
                        <span className="text-xs truncate" title={job.location}>{job.location || 'Remote'}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <FaBriefcase className="text-secondary-500 text-xs" />
                        <span className="text-xs truncate">{job.job_type || 'Full Time'}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <FaDollarSign className="text-accent-500 text-xs" />
                        <span className="text-xs truncate">{formatSalary(job.salary_min, job.salary_max, job.salary_currency)}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-gray-600">
                        <FaClock className="text-purple-500 text-xs" />
                        <span className="text-xs">{job.created_at ? formatDistanceToNow(new Date(job.created_at)) : 'Recently'}</span>
                    </div>
                </div>

                {/* Description Preview */}
                <p className="text-gray-500 text-xs mb-3 line-clamp-2 min-h-[2.5em]">
                    {job.description || 'No description available for this role.'}
                </p>

                {/* Footer */}
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                    <div className="flex items-center space-x-1">
                        <FaStar className="text-yellow-400 text-sm" />
                        <span className="text-xs text-gray-500">Fast Response</span>
                    </div>

                    <div className="flex space-x-2">
                        <Link
                            to={`/job/${job._id}`}
                            className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-md text-xs font-medium hover:bg-gray-200 transition-colors"
                        >
                            View
                        </Link>
                        {job.url && (
                            <a
                                href={job.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 bg-gradient-to-r from-primary-600 to-secondary-600 text-white rounded-md text-xs font-medium hover:shadow-md transition-all flex items-center"
                            >
                                Apply <FaExternalLinkAlt className="ml-1 text-[10px]" />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
