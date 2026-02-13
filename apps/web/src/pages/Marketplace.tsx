import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../types';
import { api } from '../services/api';
import { Card, Button, Badge, Input } from '../components/UI';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export const Marketplace: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'tonnage' | 'newest'>('newest');
  const [showFilters, setShowFilters] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.getProjects('buyer');
      setProjects(data);
    } catch (err) {
      setError(true);
      toast.error('Failed to load marketplace');
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort logic
  const filteredProjects = projects
    .filter(p => {
      // Type filter
      if (typeFilter !== 'All' && p.type !== typeFilter) return false;

      // Search filter
      if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;

      // Price range filter
      const price = p.pricePerTon || 0;
      if (price < priceRange.min || price > priceRange.max) return false;

      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return (a.pricePerTon || 0) - (b.pricePerTon || 0);
        case 'price-desc':
          return (b.pricePerTon || 0) - (a.pricePerTon || 0);
        case 'tonnage':
          return b.tonnage - a.tonnage;
        case 'newest':
        default:
          return 0; // Keep original order
      }
    });

  // Pagination logic
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedProjects = filteredProjects.slice(startIndex, startIndex + itemsPerPage);

  const handleCardClick = (projectId: string) => {
    navigate(`/marketplace/${projectId}`);
  };

  if (loading) {
    return <LoadingSpinner text="Loading marketplace..." />;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <EmptyState
          title="Failed to Load"
          description="Unable to fetch marketplace listings"
          action={{ label: 'Retry', onClick: loadProjects }}
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-6xl font-bold mb-2">MARKET</h1>
          <div className="font-mono text-xs text-nothing-red flex items-center gap-2">
            <span className="w-2 h-2 bg-nothing-red animate-pulse block"></span>
            LIVE FEED • {filteredProjects.length} LISTINGS
          </div>
        </div>

        {/* Search Bar */}
        <div className="w-full md:w-96 mt-4 md:mt-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e: any) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap gap-4 mb-6">
        {/* Type Filter */}
        <div className="flex gap-2 font-mono text-sm">
          {['All', 'Solar', 'Wind', 'Forestry'].map(f => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`px-4 py-2 border transition-colors ${typeFilter === f
                ? 'bg-white text-black border-white'
                : 'border-white/20 text-gray-500 hover:border-white hover:text-white'
                }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-4 py-2 bg-black border border-white/20 text-white font-mono text-sm hover:border-white transition-colors cursor-pointer"
        >
          <option value="newest">Newest First</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="tonnage">Largest Volume</option>
        </select>

        {/* Advanced Filters Toggle */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          icon={<SlidersHorizontal className="w-4 h-4" />}
        >
          Filters
        </Button>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <Card className="p-6 mb-6 animate-fade-in">
          <h3 className="font-bold mb-4">Price Range</h3>
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Min Price"
              value={priceRange.min}
              onChange={(e: any) => setPriceRange({ ...priceRange, min: Number(e.target.value) })}
            />
            <Input
              type="number"
              label="Max Price"
              value={priceRange.max}
              onChange={(e: any) => setPriceRange({ ...priceRange, max: Number(e.target.value) })}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => setPriceRange({ min: 0, max: 1000 })}
          >
            Reset Filters
          </Button>
        </Card>
      )}

      {/* Project Grid */}
      {paginatedProjects.length === 0 ? (
        <EmptyState
          title="No Projects Found"
          description="Try adjusting your filters or search query"
          action={{
            label: 'Clear Filters',
            onClick: () => {
              setSearchQuery('');
              setTypeFilter('All');
              setPriceRange({ min: 0, max: 1000 });
            }
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {paginatedProjects.map(p => (
              <div key={p.id} onClick={() => handleCardClick(p.id)} className="cursor-pointer">
                <Card className="p-0 group" hoverEffect={true}>
                  <div className="relative h-64 overflow-hidden border-b border-white/10 grayscale group-hover:grayscale-0 transition-all duration-500">
                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.title} />
                    <div className="absolute top-4 left-4">
                      <Badge variant="neutral" className="bg-black/80 backdrop-blur text-white border-none">{p.type}</Badge>
                    </div>
                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black to-transparent h-20 opacity-80" />
                  </div>

                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold leading-tight max-w-[70%]">{p.title}</h3>
                      <div className="text-right">
                        <div className="text-2xl font-bold">${p.pricePerTon}</div>
                        <div className="font-mono text-[10px] text-gray-500">PER TON</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                      <div>
                        <div className="font-mono text-[10px] text-gray-500 uppercase">Location</div>
                        <div>{p.location}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-[10px] text-gray-500 uppercase">Available</div>
                        <div>{p.tonnage} T</div>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 font-mono text-sm">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                icon={<ChevronLeft className="w-4 h-4" />}
              >
                Previous
              </Button>

              <span className="text-gray-400">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                icon={<ChevronRight className="w-4 h-4" />}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
