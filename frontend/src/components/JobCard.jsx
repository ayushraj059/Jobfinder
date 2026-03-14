// src/components/JobCard.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    FiMapPin,
    FiBriefcase,
    FiDollarSign,
    FiClock,
    FiBookmark,
    FiHeart,
    FiShare2
} from 'react-icons/fi';
import ApplyButton from './ApplyButton';

const JobCard = ({ job, compact = false }) => {
    const [isSaved, setIsSaved] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const jobId = job.id || job._id || job.external_id;

    const requiredSkills = Array.isArray(job.required_skills)
        ? job.required_skills
        : (Array.isArray(job.skills) ? job.skills : []);
    const logo = job.employer_logo || job.logo;

    const getMatchColor = (score) => {
        if (score >= 80) return 'text-green-600 bg-green-50';
        if (score >= 60) return 'text-yellow-600 bg-yellow-50';
        return 'text-blue-600 bg-blue-50';
    };

    if (compact) {
        return (
            <motion.div
                whileHover={{ y: -2 }}
                className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-medium transition-all"
            >
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                            {logo ? (
                                <img src={logo} alt={job.company} className="w-6 h-6 object-contain" />
                            ) : (
                                <span className="text-lg font-bold text-primary-600">{job.company[0]}</span>
                            )}
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-900">{job.title}</h3>
                            <p className="text-sm text-gray-600">{job.company}</p>
                        </div>
                    </div>
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${getMatchColor(job.matchScore)}`}>
                        {job.matchScore}% Match
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                        <FiMapPin className="text-gray-400" />
                        <span className="truncate">{job.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <FiBriefcase className="text-gray-400" />
                        <span>{job.job_type || job.type || 'Full-time'}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <FiDollarSign className="text-gray-400" />
                        <span>
                            {job.salary_min && job.salary_max
                                ? `${job.salary_currency || 'USD'} ${job.salary_min} - ${job.salary_max}`
                                : (job.salary || 'Not listed')}
                        </span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <FiClock className="text-gray-400" />
                        <span>{job.posted_date ? new Date(job.posted_date).toLocaleDateString() : (job.posted || 'Recently')}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <div className="flex space-x-1">
                        {requiredSkills.slice(0, 2).map((skill) => (
                            <span key={skill} className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                {skill}
                            </span>
                        ))}
                        {requiredSkills.length > 2 && (
                            <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                                +{requiredSkills.length - 2}
                            </span>
                        )}
                    </div>
                    {jobId && (
                        <Link
                            to={`/job/${jobId}`}
                            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                        >
                            View Details
                        </Link>
                    )}
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            whileHover={{ y: -4 }}
            className="bg-white rounded-xl shadow-soft p-6 hover:shadow-medium transition-all"
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                        {logo ? (
                            <img src={logo} alt={job.company} className="w-8 h-8 object-contain" />
                        ) : (
                            <span className="text-xl font-bold text-primary-600">{job.company[0]}</span>
                        )}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
                        <p className="text-gray-600">{job.company}</p>
                    </div>
                </div>
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${getMatchColor(job.matchScore)}`}>
                    {job.matchScore}% Match
                </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FiMapPin className="text-gray-400" />
                    <span className="truncate">{job.location}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FiBriefcase className="text-gray-400" />
                    <span>{job.job_type || job.type || 'Full-time'}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FiDollarSign className="text-gray-400" />
                    <span>
                        {job.salary_min && job.salary_max
                            ? `${job.salary_currency || 'USD'} ${job.salary_min} - ${job.salary_max}`
                            : (job.salary || 'Not listed')}
                    </span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FiClock className="text-gray-400" />
                    <span>{job.posted_date ? new Date(job.posted_date).toLocaleDateString() : (job.posted || 'Recently')}</span>
                </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
                {requiredSkills.map((skill) => (
                    <span
                        key={skill}
                        className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                        {skill}
                    </span>
                ))}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center space-x-2">
                    <button
                        onClick={() => setIsSaved(!isSaved)}
                        className={`p-2 rounded-lg transition-colors ${isSaved ? 'bg-primary-100 text-primary-600' : 'hover:bg-gray-100 text-gray-500'
                            }`}
                    >
                        <FiBookmark />
                    </button>
                    <button
                        onClick={() => setIsLiked(!isLiked)}
                        className={`p-2 rounded-lg transition-colors ${isLiked ? 'bg-red-100 text-red-500' : 'hover:bg-gray-100 text-gray-500'
                            }`}
                    >
                        <FiHeart />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                        <FiShare2 />
                    </button>
                </div>
                <ApplyButton job={job} />
            </div>

            {job.apply_options?.length > 1 && (
                <div className="pt-3 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Also available on:</p>
                    <div className="flex flex-wrap gap-2">
                        {job.apply_options.slice(0, 3).map((opt) => (
                            <a
                                key={`${job.external_id}-${opt.publisher}`}
                                href={opt.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
                            >
                                {opt.publisher}
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default JobCard;
