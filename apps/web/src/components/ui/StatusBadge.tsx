import React, { ReactNode } from 'react';
import { ProjectStatus } from '../../types';

type Status =
    | ProjectStatus  // Include all project statuses
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'minted'
    | 'listed'
    | 'sold'
    | 'retired'
    | 'processing'
    | 'completed'
    | 'failed';

interface StatusBadgeProps {
    status: Status;
    children?: ReactNode;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, children }) => {
    const styles: Record<string, string> = {
        draft: 'bg-gray-900/50 text-gray-400 border-gray-500/50',
        pending: 'bg-yellow-900/50 text-yellow-400 border-yellow-500/50',
        pending_validation: 'bg-yellow-900/50 text-yellow-400 border-yellow-500/50',
        approved: 'bg-green-900/50 text-green-400 border-green-500/50',
        rejected: 'bg-red-900/50 text-red-400 border-red-500/50',
        minted: 'bg-blue-900/50 text-blue-400 border-blue-500/50',
        listed: 'bg-cyan-900/50 text-cyan-400 border-cyan-500/50',
        sold: 'bg-purple-900/50 text-purple-400 border-purple-500/50',
        retired: 'bg-gray-900/50 text-gray-400 border-gray-500/50',
        processing: 'bg-orange-900/50 text-orange-400 border-orange-500/50',
        completed: 'bg-green-900/50 text-green-400 border-green-500/50',
        failed: 'bg-red-900/50 text-red-400 border-red-500/50',
    };

    return (
        <span className={`px-3 py-1 text-[10px] font-mono uppercase tracking-widest border rounded-full ${styles[status]}`}>
            {children || status}
        </span>
    );
};
