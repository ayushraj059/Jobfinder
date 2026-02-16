import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getJobDetails } from '../services/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { FaMapMarkerAlt, FaBriefcase, FaDollarSign, FaExternalLinkAlt } from 'react-icons/fa';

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

    if (loading) return <LoadingSpinner />;
    if (!job) return <div>Job not found</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 py-8">
            <div className="bg-white rounded-lg shadow-lg p-8">
                <h1 className="text-3xl font-bold mb-4">{job.title}</h1>
                <div className="flex flex-wrap gap-4 mb-6 text-gray-600">
                    <div className="flex items-center"><FaBriefcase className="mr-2" />{job.company}</div>
                    <div className="flex items-center"><FaMapMarkerAlt className="mr-2" />{job.location}</div>
                    <div className="flex items-center"><FaDollarSign className="mr-2" />{job.salary_min ? `${job.salary_min} - ${job.salary_max}` : 'Salary not specified'}</div>
                </div>

                <div className="prose max-w-none mb-8">
                    <h3 className="text-xl font-semibold mb-2">Description</h3>
                    <p className="whitespace-pre-line">{job.description}</p>
                </div>

                {job.url && (
                    <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        Apply Now <FaExternalLinkAlt className="inline ml-2" />
                    </a>
                )}
            </div>
        </div>
    );
}
