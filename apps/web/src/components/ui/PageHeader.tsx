import React, { ReactNode } from 'react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    action?: ReactNode;
    breadcrumbs?: { label: string; path?: string }[];
}

export const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    subtitle,
    action,
    breadcrumbs
}) => {
    return (
        <div className="mb-8">
            {breadcrumbs && breadcrumbs.length > 0 && (
                <div className="flex items-center gap-2 mb-4 font-mono text-xs text-gray-500">
                    {breadcrumbs.map((crumb, idx) => (
                        <React.Fragment key={idx}>
                            {idx > 0 && <span>/</span>}
                            <span className={idx === breadcrumbs.length - 1 ? 'text-white' : ''}>
                                {crumb.label}
                            </span>
                        </React.Fragment>
                    ))}
                </div>
            )}

            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-4xl md:text-6xl font-bold leading-none mb-2">
                        {title}
                    </h1>
                    {subtitle && (
                        <p className="font-mono text-sm text-gray-500">{subtitle}</p>
                    )}
                </div>

                {action && (
                    <div>
                        {action}
                    </div>
                )}
            </div>

            <div className="mt-6 border-t border-white/10" />
        </div>
    );
};
