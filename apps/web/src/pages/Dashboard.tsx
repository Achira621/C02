import React, { useEffect, useState } from 'react';
import { User, Project } from '../types';
import { api } from '../services/api';
import { Button, BentoCard, Badge, Input, RetroSlider } from '../components/UI';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Plus, Wind, Sun, Trees, Activity, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Ticker: React.FC = () => {
  return (
    <div className="w-full overflow-hidden whitespace-nowrap border-b border-white/10 bg-black/40 backdrop-blur mb-6">
      <div className="animate-marquee inline-block py-2">
        {[1, 2, 3, 4].map(i => (
          <span key={i} className="mx-4 font-mono text-xs text-gray-400">
            BTC/USD <span className="text-white">$64,203</span> <span className="text-nothing-red">-1.2%</span> <span className="mx-2 text-gray-700">|</span>
            CO2/EU <span className="text-white">€85.50</span> <span className="text-green-500">+0.5%</span> <span className="mx-2 text-gray-700">|</span>
            SOLAR.IDX <span className="text-white">1,240</span> <span className="text-green-500">+2.1%</span> <span className="mx-2 text-gray-700">|</span>
          </span>
        ))}
      </div>
    </div>
  );
};

const CalculatorWidget: React.FC = () => {
  const [tons, setTons] = useState(10);
  const pricePerTon = 25;

  return (
    <BentoCard title="IMPACT SIMULATOR" className="h-full flex flex-col justify-between">
      <div className="space-y-6">
        <div>
          <div className="text-3xl font-bold text-white mb-1">${(tons * pricePerTon).toLocaleString()}</div>
          <div className="text-xs font-mono text-gray-500">ESTIMATED COST</div>
        </div>

        <RetroSlider
          min={1}
          max={100}
          value={tons}
          onChange={(e) => setTons(Number(e.target.value))}
          label="Offset Amount (Tons)"
        />

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-white/5 p-3 rounded-xl">
            <Trees className="w-5 h-5 text-green-500 mb-2" />
            <div className="text-lg font-bold">{tons * 4}</div>
            <div className="text-[9px] font-mono text-gray-500">TREES PLANTED</div>
          </div>
          <div className="bg-white/5 p-3 rounded-xl">
            <Activity className="w-5 h-5 text-nothing-red mb-2" />
            <div className="text-lg font-bold">{tons}</div>
            <div className="text-[9px] font-mono text-gray-500">CREDITS RETIRED</div>
          </div>
        </div>
      </div>
      <Button size="sm" className="w-full mt-4">Execute Offset</Button>
    </BentoCard>
  );
};

const MSMEView: React.FC<{ user: User }> = ({ user }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', tonnage: 0, price: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const data = await api.getProjects('msme');
      setProjects(data);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newProject = await api.submitProject({
      title: formData.title,
      tonnage: Number(formData.tonnage),
      pricePerTon: Number(formData.price),
      type: 'Solar',
      description: 'New sustainable energy project',
    });
    setProjects([...projects, newProject]);
    setShowForm(false);
    setFormData({ title: '', tonnage: 0, price: 0 });
  };

  // Filter logic
  const filteredProjects = projects.filter(p => {
    if (searchQuery && !p.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    return true;
  });

  const handleProjectClick = (projectId: string) => {
    navigate(`/marketplace/${projectId}`);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <LoadingSpinner text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Ticker />

      <div className="flex justify-between items-end mb-6">
        <h2 className="text-4xl font-bold leading-none">DASHBOARD <span className="text-nothing-red">.01</span></h2>
        <Button variant="outline" onClick={() => setShowForm(true)} icon={<Plus className="w-4 h-4" />}>New Entry</Button>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e: any) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 bg-black border border-white/20 text-white font-mono text-sm hover:border-white transition-colors cursor-pointer"
        >
          <option value="All">All Status</option>
          <option value="pending">Pending</option>
          <option value="listed">Listed</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px]">

        {/* Large Balance Widget */}
        <BentoCard title="VALUATION" className="md:col-span-2 md:row-span-1">
          <div className="flex items-center justify-between h-full">
            <div>
              <div className="text-6xl font-bold tracking-tighter">${user.balance.toLocaleString()}</div>
              <div className="flex items-center space-x-2 mt-2">
                <Badge variant="success">+12.4%</Badge>
                <span className="font-mono text-xs text-gray-500">SINCE LAST MONTH</span>
              </div>
            </div>
            <div className="h-24 w-32">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{ v: 10 }, { v: 20 }, { v: 15 }, { v: 40 }, { v: 30 }, { v: 50 }]}>
                  <defs>
                    <linearGradient id="colorV" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D71921" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#D71921" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="v" stroke="#D71921" fillOpacity={1} fill="url(#colorV)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </BentoCard>

        {/* Calculator Widget */}
        <div className="md:col-span-1 md:row-span-2">
          <CalculatorWidget />
        </div>

        {/* Status Widget */}
        <BentoCard title="SYSTEM STATUS" className="md:col-span-1 md:row-span-1 flex flex-col justify-center items-center text-center">
          <div className="w-16 h-16 rounded-full border-4 border-dashed border-white/20 flex items-center justify-center mb-4 animate-[spin_10s_linear_infinite]">
            <div className="w-2 h-2 bg-green-500 rounded-full" />
          </div>
          <div className="font-bold text-lg">ALL SYSTEMS NORMAL</div>
          <div className="font-mono text-xs text-gray-500 mt-1">LATENCY: 12ms</div>
        </BentoCard>

        {/* Projects List Widget (Scrollable) */}
        <BentoCard title="ACTIVE ASSETS" className="md:col-span-3 md:row-span-1 overflow-hidden flex flex-col">
          {filteredProjects.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <EmptyState
                title={searchQuery || statusFilter !== 'All' ? 'No Matching Projects' : 'No Projects Yet'}
                description={searchQuery || statusFilter !== 'All' ? 'Try adjusting your filters' : 'Submit your first project to get started'}
                action={searchQuery || statusFilter !== 'All' ? {
                  label: 'Clear Filters',
                  onClick: () => {
                    setSearchQuery('');
                    setStatusFilter('All');
                  }
                } : {
                  label: 'Create Project',
                  onClick: () => setShowForm(true)
                }}
              />
            </div>
          ) : (
            <div className="overflow-y-auto pr-2 h-full space-y-2">
              {filteredProjects.map(p => (
                <div
                  key={p.id}
                  onClick={() => handleProjectClick(p.id)}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center border border-white/10 group-hover:border-nothing-red transition-colors">
                      {p.type === 'Solar' ? <Sun size={16} /> : p.type === 'Wind' ? <Wind size={16} /> : <Trees size={16} />}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{p.title}</div>
                      <div className="font-mono text-[10px] text-gray-500">{p.location} • {p.tonnage}T</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">${p.pricePerTon}</div>
                    <Badge variant={p.status === 'listed' ? 'success' : 'warning'}>{p.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </BentoCard>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="New Asset"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            placeholder="Project Title"
            value={formData.title}
            onChange={e => setFormData({ ...formData, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              placeholder="Tonnage"
              value={formData.tonnage || ''}
              onChange={e => setFormData({ ...formData, tonnage: Number(e.target.value) })}
              required
            />
            <Input
              type="number"
              placeholder="Price ($)"
              value={formData.price || ''}
              onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
              required
            />
          </div>
          <Button type="submit" className="w-full mt-4">Initialize Token</Button>
        </form>
      </Modal>
    </div>
  );
};

// --- BUYER DASHBOARD VARIANT ---
const BuyerView: React.FC<{ user: User }> = ({ user }) => (
  <div className="h-full flex flex-col">
    <Ticker />
    <div className="flex justify-between items-end mb-6">
      <h2 className="text-4xl font-bold leading-none">PORTFOLIO <span className="text-gray-600">VIEW</span></h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 h-full">
      <BentoCard title="TOTAL OFFSET" className="bg-nothing-red text-white border-none">
        <div className="flex flex-col h-full justify-between">
          <div className="text-6xl font-bold">{user.carbonCredits}</div>
          <div className="font-mono text-sm opacity-80">TONS CO2e RETIRED</div>
          <Wind className="absolute bottom-4 right-4 opacity-20 w-32 h-32" />
        </div>
      </BentoCard>

      <div className="md:col-span-2">
        <CalculatorWidget />
      </div>

      <BentoCard title="RECENT ACTIVITY" className="md:col-span-3">
        <div className="space-y-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex justify-between items-center p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-mono">#{i}84</div>
                <div>
                  <div className="font-bold text-sm">Amazon Reforestation Batch A</div>
                  <div className="text-[10px] font-mono text-gray-500">24 MINS AGO</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-nothing-red">-24.50 USD</div>
                <div className="text-[10px] font-mono text-green-500">COMPLETED</div>
              </div>
            </div>
          ))}
        </div>
      </BentoCard>
    </div>
  </div>
);

export const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  return (
    <div className="h-full pb-20">
      {user.role === 'msme' && <MSMEView user={user} />}
      {user.role === 'buyer' && <BuyerView user={user} />}
      {user.role === 'validator' && <div className="text-center font-mono mt-20 text-gray-500">ACCESS RESTRICTED</div>}
    </div>
  );
};
