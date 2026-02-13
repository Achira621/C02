import React, { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    subtitle?: string;
    icon?: LucideIcon;
    trend?: {
        value: number;
        direction: 'up' | 'down';
    };
    children?: ReactNode;
    className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    subtitle,
    icon: Icon,
    trend,
    children,
    className = ''
}) => {
    return (
        <div className={`glass-panel p-6 ${className}`}>
            <div className="flex items-start justify-between mb-4">
                <p className="font-mono text-xs text-gray-500 uppercase tracking-wider">
                    {title}
                </p>
                {Icon && (
                    <div className="p-2 bg-white/5 rounded-lg">
                        <Icon className="w-5 h-5 text-gray-400" />
                    </div>
                )}
            </div>

            <div className="text-4xl font-bold text-white mb-2">
                {value}
            </div>

            <div className="flex items-center gap-2">
                {subtitle && (
                    <p className="font-mono text-xs text-gray-500">{subtitle}</p>
                )}

                {trend && (
                    <span className={`font-mono text-xs ${trend.direction === 'up' ? 'text-green-500' : 'text-red-500'
                        }`}>
                        {trend.direction === 'up' ? '↑' : '↓'} {Math.abs(trend.value)}%
                    </span>
                )}
            </div>

            {children && (
                <div className="mt-4 pt-4 border-t border-white/10">
                    {children}
                </div>
            )}
        </div>
    );
};
