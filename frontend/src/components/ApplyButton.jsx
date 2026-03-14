import React, { useState } from 'react';

const isValidHttpUrl = (value) => {
    if (!value || typeof value !== 'string') return false;
    return value.startsWith('http://') || value.startsWith('https://');
};

const buildFallbackApplyUrl = (job) => {
    const parts = [job?.title || 'job', job?.company || '', job?.location || '', 'apply'];
    const query = parts.filter(Boolean).join(' ');
    return `https://www.google.com/search?q=${encodeURIComponent(query)}`;
};

export const resolveApplyUrl = (job) => {
    if (isValidHttpUrl(job?.direct_apply_url)) return job.direct_apply_url;
    if (job?.apply_options?.length > 0 && isValidHttpUrl(job.apply_options[0]?.link)) {
        return job.apply_options[0].link;
    }
    if (isValidHttpUrl(job?.url)) return job.url;
    if (isValidHttpUrl(job?.fallback_apply_url)) return job.fallback_apply_url;
    return buildFallbackApplyUrl(job);
};

export default function ApplyButton({ job, className = '' }) {
    const [opening, setOpening] = useState(false);
    const applyUrl = resolveApplyUrl(job);

    const handleApply = () => {
        if (!applyUrl) return;
        setOpening(true);
        window.open(applyUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => setOpening(false), 900);
    };

    return (
        <button
            type="button"
            onClick={handleApply}
            disabled={opening}
            className={className || "px-4 py-2 bg-gradient-to-r from-primary-600 to-accent-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-shadow disabled:opacity-70"}
        >
            {opening ? 'Opening...' : 'Apply Now'}
        </button>
    );
}
