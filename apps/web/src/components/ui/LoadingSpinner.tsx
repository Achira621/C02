import React from 'react';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
    size = 'md',
    text
}) => {
    const sizeClasses = {
        sm: 'w-6 h-6',
        md: 'w-12 h-12',
        lg: 'w-20 h-20'
    };

    return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className={`${sizeClasses[size]} border-4 border-white/20 border-t-nothing-red rounded-full animate-spin`} />
            {text && (
                <p className="mt-4 font-mono text-sm text-gray-500 uppercase tracking-wider">
                    {text}
                </p>
            )}
        </div>
    );
};
