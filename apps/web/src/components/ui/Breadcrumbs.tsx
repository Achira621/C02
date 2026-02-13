import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
    projectTitle?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ projectTitle }) => {
    const location = useLocation();
    const params = useParams();

    // Parse pathname into segments
    const pathSegments = location.pathname.split('/').filter(Boolean);

    // Map route segments to readable names
    const getSegmentName = (segment: string): string => {
        // Check if it's a dynamic ID
        if (params.id && segment === params.id) {
            return projectTitle || 'Details';
        }

        // Map known routes
        const routeNames: Record<string, string> = {
            'dashboard': 'Dashboard',
            'marketplace': 'Marketplace',
            'retire': 'Retire Credits',
            'subscriptions': 'Subscriptions',
            'profile': 'Profile',
            'auth': 'Login'
        };

        return routeNames[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
    };

    // Build breadcrumb path
    const buildPath = (index: number): string => {
        return '/' + pathSegments.slice(0, index + 1).join('/');
    };

    // Don't show breadcrumbs on landing or auth pages
    if (pathSegments.length === 0 || pathSegments[0] === 'auth') {
        return null;
    }

    return (
        <nav className="flex items-center gap-2 font-mono text-xs text-gray-500 mb-6">
            <Link
                to="/"
                className="flex items-center gap-1 hover:text-white transition-colors"
            >
                <Home className="w-3 h-3" />
                <span>Home</span>
            </Link>

            {pathSegments.map((segment, index) => {
                const isLast = index === pathSegments.length - 1;
                const path = buildPath(index);
                const name = getSegmentName(segment);

                return (
                    <React.Fragment key={path}>
                        <ChevronRight className="w-3 h-3" />
                        {isLast ? (
                            <span className="text-white">{name}</span>
                        ) : (
                            <Link
                                to={path}
                                className="hover:text-white transition-colors"
                            >
                                {name}
                            </Link>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
};
