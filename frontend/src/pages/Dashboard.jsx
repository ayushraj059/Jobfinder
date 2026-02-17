// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaChartBar,
    FaBrain,
    FaGraduationCap,
    FaRocket,
    FaCheckCircle,
    FaTimesCircle,
    FaLightbulb,
    FaArrowRight
} from 'react-icons/fa';
import { getRecommendations } from '../services/api';
import JobList from '../components/JobList';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
    const [userSkills, setUserSkills] = useState([]);
    const [newSkill, setNewSkill] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleAddSkill = () => {
        if (newSkill.trim() && !userSkills.includes(newSkill.trim())) {
            setUserSkills([...userSkills, newSkill.trim()]);
            setNewSkill('');
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setUserSkills(userSkills.filter(skill => skill !== skillToRemove));
    };

    const handleGetRecommendations = async () => {
        setLoading(true);
        try {
            const response = await getRecommendations(userSkills, null, null, null);
            setRecommendations(response.recommendations);
            setAnalysis(response.analysis);
        } catch (error) {
            console.error('Error getting recommendations:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-display font-bold mb-2">
                        <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                            Your Skill Dashboard
                        </span>
                    </h1>
                    <p className="text-gray-600">
                        Track your skills, see matching jobs, and identify skills to learn
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Skills Input */}
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
                        >
                            <h2 className="text-xl font-bold mb-4 flex items-center space-x-2">
                                <FaBrain className="text-primary-500" />
                                <span>Your Skills</span>
                            </h2>

                            {/* Skill Input */}
                            <div className="flex mb-4">
                                <input
                                    type="text"
                                    value={newSkill}
                                    onChange={(e) => setNewSkill(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                                    placeholder="Add a skill (e.g., Python)"
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                />
                                <button
                                    onClick={handleAddSkill}
                                    className="px-4 py-2 bg-primary-600 text-white rounded-r-lg hover:bg-primary-700"
                                >
                                    Add
                                </button>
                            </div>

                            {/* Skills List */}
                            <div className="flex flex-wrap gap-2 mb-6 min-h-[100px] p-3 bg-gray-50 rounded-lg">
                                {userSkills.length > 0 ? (
                                    userSkills.map((skill) => (
                                        <span
                                            key={skill}
                                            className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                                        >
                                            {skill}
                                            <button
                                                onClick={() => handleRemoveSkill(skill)}
                                                className="ml-2 text-primary-600 hover:text-primary-800"
                                            >
                                                <FaTimesCircle size={14} />
                                            </button>
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-gray-400 text-sm w-full text-center py-4">
                                        Add your skills to get personalized recommendations
                                    </p>
                                )}
                            </div>

                            {/* Get Recommendations Button */}
                            <button
                                onClick={handleGetRecommendations}
                                disabled={loading}
                                className="w-full py-3 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg font-semibold hover:shadow-lg transition-shadow disabled:opacity-50 flex items-center justify-center space-x-2"
                            >
                                {loading ? (
                                    <LoadingSpinner />
                                ) : (
                                    <>
                                        <FaRocket />
                                        <span>Get Recommendations</span>
                                    </>
                                )}
                            </button>

                            {/* Analysis Summary */}
                            {analysis && analysis.skill_analysis && (
                                <div className="mt-6 pt-6 border-t border-gray-200">
                                    <h3 className="font-semibold mb-3 flex items-center space-x-2">
                                        <FaChartBar className="text-primary-500" />
                                        <span>Skill Analysis</span>
                                    </h3>

                                    {/* Job Distribution */}
                                    <div className="space-y-2 mb-4">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">High Match Jobs</span>
                                            <span className="font-semibold text-green-600">
                                                {analysis.skill_analysis.job_distribution?.high_match || 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Medium Match Jobs</span>
                                            <span className="font-semibold text-yellow-600">
                                                {analysis.skill_analysis.job_distribution?.medium_match || 0}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-600">Potential Jobs</span>
                                            <span className="font-semibold text-orange-600">
                                                {analysis.skill_analysis.job_distribution?.low_match || 0}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Top Skills to Learn */}
                                    {analysis.skill_analysis.top_skills_to_learn?.length > 0 && (
                                        <div>
                                            <p className="text-sm font-medium text-gray-700 mb-2 flex items-center space-x-1">
                                                <FaGraduationCap className="text-yellow-500" />
                                                <span>Top skills to learn:</span>
                                            </p>
                                            <div className="space-y-2">
                                                {analysis.skill_analysis.top_skills_to_learn.slice(0, 5).map((skill, index) => (
                                                    <div key={skill} className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-600">{skill}</span>
                                                        <span className="text-primary-600 font-medium">
                                                            +{analysis.skill_analysis.skill_frequencies?.[skill] || 0} jobs
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    </div>

                    {/* Right Column - Recommendations */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                        >
                            {/* Message Banner */}
                            {analysis && (
                                <div className={`mb-6 p-4 rounded-lg ${analysis.skills_detected
                                        ? 'bg-green-50 border border-green-200'
                                        : 'bg-yellow-50 border border-yellow-200'
                                    }`}>
                                    <p className="flex items-center space-x-2">
                                        {analysis.skills_detected ? (
                                            <FaCheckCircle className="text-green-500" />
                                        ) : (
                                            <FaLightbulb className="text-yellow-500" />
                                        )}
                                        <span className={analysis.skills_detected ? 'text-green-700' : 'text-yellow-700'}>
                                            {analysis.message || analysis.skill_analysis?.message}
                                        </span>
                                    </p>
                                </div>
                            )}

                            {/* Job List */}
                            {loading ? (
                                <div className="flex justify-center items-center h-64 bg-white rounded-xl">
                                    <LoadingSpinner />
                                </div>
                            ) : (
                                <>
                                    {recommendations.length > 0 ? (
                                        <>
                                            <p className="text-sm text-gray-600 mb-4">
                                                Showing {recommendations.length} jobs based on your skills
                                            </p>
                                            <JobList jobs={recommendations} />
                                        </>
                                    ) : (
                                        <div className="bg-white rounded-xl p-12 text-center">
                                            <FaBrain className="text-6xl text-gray-300 mx-auto mb-4" />
                                            <h3 className="text-xl font-semibold text-gray-700 mb-2">
                                                No Recommendations Yet
                                            </h3>
                                            <p className="text-gray-500 mb-6">
                                                Add your skills and click "Get Recommendations" to see matching jobs
                                            </p>
                                            <div className="flex justify-center space-x-4">
                                                {['Python', 'JavaScript', 'React', 'Data Science'].map((skill) => (
                                                    <button
                                                        key={skill}
                                                        onClick={() => setUserSkills([...userSkills, skill])}
                                                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                                                    >
                                                        + {skill}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
}
