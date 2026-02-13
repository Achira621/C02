import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { Button } from '../UI';

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description?: string;
    action?: {
        label: string;
        onClick: () => void;
    };
    children?: ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
    icon: Icon,
    title,
    description,
    action,
    children
}) => {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            {Icon && (
                <div className="mb-6 p-4 bg-white/5 rounded-full border border-white/10">
                    <Icon className="w-12 h-12 text-gray-500" />
                </div>
            )}

            <h3 className="text-2xl font-bold text-white mb-2">{title}</h3>

            {description && (
                <p className="font-mono text-sm text-gray-500 mb-6 max-w-md">
                    {description}
                </p>
            )}

            {action && (
                <Button onClick={action.onClick} className="mt-4">
                    {action.label}
                </Button>
            )}

            {children}
        </div>
    );
};
