import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaMapMarkerAlt,
    FaDollarSign,
    FaTags,
    FaRobot,
    FaPlus,
    FaTimes,
    FaFilter,
    FaChevronDown,
    FaChevronUp
} from 'react-icons/fa';

export default function Filters({ filters, onFilterChange, onGetRecommendations, useRecommendations, userProfile }) {
    const [newSkill, setNewSkill] = useState('');
    const [isExpanded, setIsExpanded] = useState(true);
    const [localFilters, setLocalFilters] = useState(filters);

    useEffect(() => {
        setLocalFilters(filters);
    }, [filters]);

    const handleChange = (key, value) => {
        const updated = { ...localFilters, [key]: value };
        setLocalFilters(updated);
        onFilterChange(updated);
    };

    const addSkill = () => {
        if (newSkill.trim() && !localFilters.skills.includes(newSkill.trim())) {
            const updatedSkills = [...localFilters.skills, newSkill.trim()];
            handleChange('skills', updatedSkills);
            setNewSkill('');
        }
    };

    const removeSkill = (skillToRemove) => {
        const updatedSkills = localFilters.skills.filter(skill => skill !== skillToRemove);
        handleChange('skills', updatedSkills);
    };

    const useProfileSkills = () => {
        if (userProfile?.skills) {
            handleChange('skills', userProfile.skills);
        }
    };

    return (
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg overflow-hidden">
            {/* Header */}
            <div
                className="bg-gradient-to-r from-primary-500 to-secondary-500 p-4 cursor-pointer flex justify-between items-center"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center space-x-2">
                    <FaFilter className="text-white" />
                    <h3 className="font-semibold text-white">Filters & Preferences</h3>
                </div>
                {isExpanded ? <FaChevronUp className="text-white" /> : <FaChevronDown className="text-white" />}
            </div>

            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 space-y-4"
                    >
                        {/* Location Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                                <FaMapMarkerAlt className="text-primary-500" />
                                <span>Location</span>
                            </label>
                            <input
                                type="text"
                                value={localFilters.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                placeholder="City, State, or Remote"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>

                        {/* Skills Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                                <FaTags className="text-secondary-500" />
                                <span>Skills</span>
                            </label>

                            {userProfile && (
                                <button
                                    onClick={useProfileSkills}
                                    className="mb-2 text-xs text-primary-600 hover:text-primary-700 flex items-center space-x-1"
                                >
                                    <FaRobot />
                                    <span>Use skills from resume</span>
                                </button>
                            )}

                            <div className="flex mb-2">
                                <input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                                    placeholder="Add a skill"
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={addSkill}
                                    className="px-4 py-2 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-r-lg hover:shadow-md transition-shadow"
                                >
                                    <FaPlus />
                                </motion.button>
                            </div>

                            <div className="flex flex-wrap gap-2 mt-2">
                                {localFilters.skills.map((skill, index) => (
                                    <motion.span
                                        key={skill}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-800 border border-primary-200"
                                    >
                                        {skill}
                                        <button
                                            onClick={() => removeSkill(skill)}
                                            className="ml-2 text-primary-600 hover:text-primary-800"
                                        >
                                            <FaTimes size={12} />
                                        </button>
                                    </motion.span>
                                ))}
                            </div>
                        </div>

                        {/* Salary Range */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center space-x-2">
                                <FaDollarSign className="text-accent-500" />
                                <span>Salary Range (USD)</span>
                            </label>
                            <div className="flex space-x-2">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        value={localFilters.salaryMin}
                                        onChange={(e) => handleChange('salaryMin', e.target.value)}
                                        placeholder="Min"
                                        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        value={localFilters.salaryMax}
                                        onChange={(e) => handleChange('salaryMax', e.target.value)}
                                        placeholder="Max"
                                        className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* AI Recommendations Button */}
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onGetRecommendations}
                            disabled={localFilters.skills.length === 0 && !userProfile}
                            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center space-x-2 transition-all ${localFilters.skills.length > 0 || userProfile
                                    ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg'
                                    : 'bg-gray-300 cursor-not-allowed text-gray-500'
                                }`}
                        >
                            <FaRobot className="text-lg" />
                            <span>Get AI-Powered Recommendations</span>
                        </motion.button>

                        {useRecommendations && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-xs text-green-600 text-center bg-green-50 p-2 rounded-lg"
                            >
                                ✨ AI recommendations are active based on your skills
                            </motion.p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
