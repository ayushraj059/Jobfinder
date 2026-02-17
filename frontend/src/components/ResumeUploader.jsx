// frontend/src/components/ResumeUploader.jsx
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaUpload,
    FaFilePdf,
    FaFileWord,
    FaFileAlt,
    FaTimesCircle,
    FaRobot,
    FaChartBar,
    FaTags,
    FaMapMarkerAlt,
    FaCheckCircle,
    FaSpinner
} from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function ResumeUploader({ onAnalysisComplete }) {
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [analysis, setAnalysis] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);

    const onDrop = useCallback(async (acceptedFiles) => {
        const uploadedFile = acceptedFiles[0];

        // Validate file type
        const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(uploadedFile.type)) {
            toast.error('Please upload a PDF or Word document');
            return;
        }

        // Validate file size (max 5MB)
        if (uploadedFile.size > 5 * 1024 * 1024) {
            toast.error('File size should be less than 5MB');
            return;
        }

        setFile(uploadedFile);

        // Simulate file upload and analysis
        await analyzeResume(uploadedFile);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        multiple: false,
        accept: {
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
        }
    });

    const analyzeResume = async (file) => {
        setUploading(true);
        setUploadProgress(0);

        // Simulate progress
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    return 100;
                }
                return prev + 10;
            });
        }, 300);

        try {
            // Simulate API call - in production, replace with actual API
            setTimeout(() => {
                // Enhanced mock analysis with more skills
                const mockAnalysis = {
                    name: "John Doe",
                    email: "john.doe@example.com",
                    phone: "+1 (555) 123-4567",
                    location: "San Francisco, CA",
                    skills: [
                        "Python", "JavaScript", "React", "Node.js", "MongoDB",
                        "AWS", "Docker", "Kubernetes", "Machine Learning",
                        "Data Analysis", "TensorFlow", "PyTorch", "TypeScript",
                        "Express.js", "PostgreSQL", "Redis", "Jenkins", "Git",
                        "REST APIs", "GraphQL", "Redux", "Next.js", "Tailwind CSS"
                    ],
                    experience: [
                        {
                            company: "Tech Corp",
                            role: "Senior Developer",
                            duration: "2020 - Present",
                            description: "Led development of microservices architecture"
                        },
                        {
                            company: "StartUp Inc",
                            role: "Full Stack Developer",
                            duration: "2018 - 2020",
                            description: "Developed responsive web applications"
                        }
                    ],
                    education: {
                        degree: "B.S. Computer Science",
                        university: "Stanford University",
                        year: "2018"
                    },
                    recommendedRoles: [
                        "Senior Software Engineer",
                        "Tech Lead",
                        "Machine Learning Engineer",
                        "Full Stack Developer",
                        "Cloud Architect",
                        "DevOps Engineer"
                    ],
                    skillMatch: {
                        technical: 85,
                        leadership: 70,
                        communication: 90
                    }
                };

                setAnalysis(mockAnalysis);

                // Call the callback with analysis data
                if (onAnalysisComplete) {
                    onAnalysisComplete(mockAnalysis);
                }

                toast.success('Resume analyzed successfully! Finding matching jobs...');
                setUploading(false);
                clearInterval(interval);
            }, 3000);

        } catch (error) {
            toast.error('Failed to analyze resume');
            setUploading(false);
            clearInterval(interval);
        }
    };

    const removeFile = () => {
        setFile(null);
        setAnalysis(null);
        setUploadProgress(0);
    };

    const getFileIcon = (fileType) => {
        if (fileType?.includes('pdf')) return <FaFilePdf className="text-red-500 text-xl" />;
        if (fileType?.includes('word')) return <FaFileWord className="text-blue-500 text-xl" />;
        return <FaFileAlt className="text-gray-500 text-xl" />;
    };

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary-500 via-secondary-500 to-accent-500 p-6">
                <h2 className="text-2xl font-display font-bold text-white flex items-center space-x-2">
                    <FaRobot className="text-3xl animate-bounce" />
                    <span>AI Resume Analyzer</span>
                </h2>
                <p className="text-primary-100 mt-2">
                    Upload your resume and let AI extract your skills for personalized job matches
                </p>
            </div>

            {/* Upload Area or Analysis Results */}
            <div className="p-6">
                {!analysis ? (
                    <>
                        <motion.div
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            {...getRootProps()}
                            className={`border-3 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragActive
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                                }`}
                        >
                            <input {...getInputProps()} />
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="inline-block p-4 bg-gradient-to-br from-primary-100 to-secondary-100 rounded-full mb-4"
                            >
                                <FaUpload className="text-4xl text-primary-600" />
                            </motion.div>
                            <p className="text-lg font-medium text-gray-700 mb-2">
                                {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                            </p>
                            <p className="text-sm text-gray-500 mb-4">
                                or <span className="text-primary-600 font-semibold">browse files</span>
                            </p>
                            <p className="text-xs text-gray-400">
                                Supports PDF, DOC, DOCX (Max 5MB)
                            </p>
                        </motion.div>

                        {/* File Preview */}
                        <AnimatePresence>
                            {file && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    className="mt-4 p-4 bg-gray-50 rounded-lg flex items-center justify-between"
                                >
                                    <div className="flex items-center space-x-3">
                                        {getFileIcon(file.type)}
                                        <div>
                                            <p className="font-medium text-gray-700">{file.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {(file.size / 1024).toFixed(2)} KB
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={removeFile}
                                        className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                                    >
                                        <FaTimesCircle className="text-gray-500 hover:text-red-500" />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Upload Progress */}
                        {uploading && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-4"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-sm font-medium text-gray-700">Analyzing resume...</span>
                                    <span className="text-sm text-gray-500">{uploadProgress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${uploadProgress}%` }}
                                        className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2.5 rounded-full"
                                    />
                                </div>
                            </motion.div>
                        )}
                    </>
                ) : (
                    // Analysis Results
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        {/* Candidate Info */}
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{analysis.name}</h3>
                                <p className="text-gray-600 flex items-center space-x-2 mt-1">
                                    <FaMapMarkerAlt className="text-primary-500" />
                                    <span>{analysis.location}</span>
                                </p>
                            </div>
                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-lg"
                            >
                                {analysis.skillMatch.technical}%
                            </motion.div>
                        </div>

                        {/* Skills Tags */}
                        <div className="mb-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                                <FaTags className="text-primary-500" />
                                <span>Extracted Skills ({analysis.skills.length})</span>
                            </h4>
                            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-2 bg-gray-50 rounded-lg">
                                {analysis.skills.map((skill, index) => (
                                    <motion.span
                                        key={skill}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.02 }}
                                        className="px-3 py-1 bg-gradient-to-r from-primary-100 to-secondary-100 text-primary-700 rounded-full text-sm font-medium border border-primary-200"
                                    >
                                        {skill}
                                    </motion.span>
                                ))}
                            </div>
                        </div>

                        {/* Skill Match Chart */}
                        <div className="mb-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center space-x-2">
                                <FaChartBar className="text-primary-500" />
                                <span>Skill Analysis</span>
                            </h4>
                            <div className="space-y-2">
                                {Object.entries(analysis.skillMatch).map(([key, value]) => (
                                    <div key={key}>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="capitalize text-gray-600">{key}</span>
                                            <span className="font-semibold text-primary-600">{value}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${value}%` }}
                                                className="bg-gradient-to-r from-primary-500 to-secondary-500 h-2 rounded-full"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recommended Roles */}
                        <div className="mb-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2">🎯 Recommended Roles</h4>
                            <div className="grid grid-cols-2 gap-2">
                                {analysis.recommendedRoles.slice(0, 4).map((role, index) => (
                                    <motion.button
                                        key={role}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="p-2 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg text-left hover:shadow-md transition-shadow text-sm"
                                    >
                                        <p className="font-medium text-gray-800">{role}</p>
                                    </motion.button>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex space-x-3">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    if (onAnalysisComplete) {
                                        onAnalysisComplete(analysis);
                                    }
                                }}
                                className="flex-1 bg-gradient-to-r from-primary-500 to-secondary-500 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-shadow flex items-center justify-center space-x-2"
                            >
                                <FaCheckCircle />
                                <span>Find Matching Jobs</span>
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={removeFile}
                                className="px-4 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                Upload New
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
