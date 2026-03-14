import React from 'react';
import JobCard from './JobCard';

export default function JobList({ jobs }) {
    if (jobs.length === 0) {
        return (
            <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-600">
                    Try adjusting your search criteria or adding more skills for better recommendations.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {jobs.map((job) => (
                <JobCard key={job.id || job._id || job.external_id} job={job} />
            ))}
        </div>
    );
}
