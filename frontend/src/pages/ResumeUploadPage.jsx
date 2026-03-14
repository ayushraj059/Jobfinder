// src/pages/ResumeUploadPage.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ResumeUploader from '../components/ResumeUploader';
import JobCard from '../components/JobCard';
import { getRecommendations } from '../api';
import toast from 'react-hot-toast';

const ResumeUploadPage = () => {
    const [matchingJobs, setMatchingJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(false);

    const handleAnalysisComplete = async (analysis) => {
        // Once resume is analyzed, fetch recommendations based on extracted skills
        setLoadingJobs(true);
        try {
            const result = await getRecommendations({
                skills: analysis.skills,
                preferred_location: analysis.location,
            });

            if (result.success) {
                setMatchingJobs(result.recommendations);
                toast.success(`Found ${result.total} matching jobs based on your resume!`);
            }
        } catch (error) {
            console.error('Error fetching recommendations:', error);
            toast.error('Failed to find matching jobs');
        } finally {
            setLoadingJobs(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
        >
            <div className="bg-white rounded-xl shadow-soft p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">Resume Analysis</h1>
                <p className="text-gray-600 mb-6">
                    Upload your resume to get instant AI-powered job recommendations tailored to your skills and experience.
                </p>

                <ResumeUploader onAnalysisComplete={handleAnalysisComplete} />
            </div>

            {/* Matching Jobs Section */}
            {matchingJobs.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-gray-900">
                        Matching Jobs based on your Resume
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {matchingJobs.map((job) => (
                            <JobCard key={job.external_id || job._id} job={{
                                ...job,
                                id: job.external_id || job._id,
                                matchScore: job.matchScore
                            }} />
                        ))}
                    </div>
                </div>
            )}

            {loadingJobs && (
                <div className="text-center py-8">
                    <p className="text-gray-500">Finding the perfect jobs for you...</p>
                </div>
            )}
        </motion.div>
    );
};

export default ResumeUploadPage;
