import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Project, User } from '../types';
import { api } from '../services/api';
import { Button, Card } from '../components/UI';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { StatCard } from '../components/ui/StatCard';
import { Modal } from '../components/ui/Modal';
import { MapPin, ShieldCheck, Leaf, TrendingUp, CheckCircle as CheckCircleIcon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

export const CreditDetail: React.FC<{ user: User }> = ({ user: _user }) => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [purchaseAmount, setPurchaseAmount] = useState(1);
    const [showBuyModal, setShowBuyModal] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (id) loadProject(id);
    }, [id]);

    const loadProject = async (projectId: string) => {
        try {
            const data = await api.getProjects();
            const found = data.find((p: Project) => p.id === projectId);
            setProject(found || null);
        } catch (err) {
            toast.error('Failed to load project details');
        } finally {
            setLoading(false);
        }
    };

    // Mock price history data
    const chartData = useMemo(() => Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
        price: (project?.pricePerTon || 30) * (0.8 + Math.random() * 0.4)
    })), [project]);

    const handleBuy = async () => {
        if (!project) return;
        setProcessing(true);
        try {
            await api.buyCredit(project.id, purchaseAmount);
            toast.success(`Successfully purchased ${purchaseAmount} tons!`);
            setShowBuyModal(false);
            navigate('/dashboard');
        } catch (err) {
            toast.error('Purchase failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) return <LoadingSpinner text="Loading credit details..." />;
    if (!project) return <div className="p-20 text-center">Project not found</div>;

    return (
        <div className="pb-20">
            <PageHeader
                title={project.title}
                subtitle={`Vintage: ${project.vintage || '2025'}`}
                breadcrumbs={[
                    { label: 'Marketplace', path: '/marketplace' },
                    { label: 'Credit Details' }
                ]}
                action={
                    <div className="flex gap-4">
                        <Button variant="outline" onClick={() => navigate('/marketplace')}>Back</Button>
                        <Button onClick={() => setShowBuyModal(true)}>Aquire Credits</Button>
                    </div>
                }
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="p-8">
                        <div className="flex flex-wrap gap-4 mb-6">
                            <StatusBadge status={project.status} />
                            <div className="flex items-center gap-2 text-sm font-mono text-gray-400 border border-white/10 px-3 py-1 rounded-full">
                                <MapPin className="w-4 h-4" /> {project.location}
                            </div>
                            <div className="flex items-center gap-2 text-sm font-mono text-gray-400 border border-white/10 px-3 py-1 rounded-full">
                                <Leaf className="w-4 h-4" /> {project.type}
                            </div>
                        </div>

                        <h3 className="text-xl font-bold mb-4">Project Overview</h3>
                        <p className="text-gray-300 leading-relaxed mb-6">
                            {project.description || 'This project focuses on sustainable carbon sequestration through verified methodologies. By investing in these credits, you are directly supporting environmental restoration and community development.'}
                        </p>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/10">
                            <div>
                                <div className="font-mono text-xs text-gray-500 uppercase">Validator</div>
                                <div className="flex items-center gap-2 mt-1">
                                    <ShieldCheck className="w-4 h-4 text-green-500" />
                                    <span>Verra</span>
                                </div>
                            </div>
                            <div>
                                <div className="font-mono text-xs text-gray-500 uppercase">Methodology</div>
                                <div className="mt-1">VM0015</div>
                            </div>
                            <div>
                                <div className="font-mono text-xs text-gray-500 uppercase">Vintage</div>
                                <div className="mt-1">2024-2025</div>
                            </div>
                            <div>
                                <div className="font-mono text-xs text-gray-500 uppercase">Serial No.</div>
                                <div className="mt-1 font-mono text-xs truncate">VCU-1933-281-1...</div>
                            </div>
                        </div>
                    </Card>

                    {/* Price History Chart */}
                    <Card className="p-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">Price History</h3>
                            <div className="font-mono text-xs text-green-500 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" /> +12.4% last 30d
                            </div>
                        </div>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#d71921" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#d71921" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <XAxis dataKey="date" hide />
                                    <YAxis hide domain={['auto', 'auto']} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#000', border: '1px solid #333', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Area type="monotone" dataKey="price" stroke="#d71921" fillOpacity={1} fill="url(#colorPrice)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <StatCard
                        title="Current Price"
                        value={`$${project.pricePerTon}`}
                        subtitle="Per Carbon Ton"
                        trend={{ value: 2.5, direction: 'up' }}
                    />

                    <StatCard
                        title="Available Volume"
                        value={`${project.tonnage.toLocaleString()} T`}
                        subtitle="Immediate Settlement"
                    />

                    <Card className="p-6 bg-gradient-to-br from-white/5 to-transparent">
                        <h3 className="font-bold mb-4">Investment Impact</h3>
                        <ul className="space-y-3 text-sm text-gray-400">
                            <li className="flex gap-2">
                                <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                <span>Offsets approx. {purchaseAmount} passenger flights</span>
                            </li>
                            <li className="flex gap-2">
                                <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                <span>Supports local biodiversity</span>
                            </li>
                            <li className="flex gap-2">
                                <CheckCircleIcon className="w-5 h-5 text-green-500 shrink-0" />
                                <span>Auditable on-chain proof</span>
                            </li>
                        </ul>
                        <Button className="w-full mt-6" onClick={() => setShowBuyModal(true)}>
                            Buy Credits
                        </Button>
                    </Card>
                </div>
            </div>

            {/* Buy Modal */}
            <Modal
                isOpen={showBuyModal}
                onClose={() => setShowBuyModal(false)}
                title="Acquire Carbon Credits"
            >
                <div className="space-y-6">
                    <div className="p-4 bg-white/5 rounded-xl flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-800 rounded-lg overflow-hidden">
                            {/* Image placeholder */}
                            <div className="w-full h-full bg-nothing-red/20 flex items-center justify-center text-nothing-red font-bold">CO2</div>
                        </div>
                        <div>
                            <h4 className="font-bold">{project.title}</h4>
                            <p className="text-sm text-gray-500">{project.type} • {project.location}</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-mono text-gray-500 mb-2">AMOUNT (TONS)</label>
                        <div className="flex gap-4">
                            <input
                                type="range"
                                min="1"
                                max={project.tonnage}
                                value={purchaseAmount}
                                onChange={(e) => setPurchaseAmount(parseInt(e.target.value))}
                                className="flex-1 accent-nothing-red"
                            />
                            <input
                                type="number"
                                value={purchaseAmount}
                                onChange={(e) => setPurchaseAmount(parseInt(e.target.value))}
                                className="w-24 bg-black border border-white/20 rounded-lg px-3 py-2 font-mono text-center focus:border-nothing-red outline-none"
                            />
                        </div>
                    </div>

                    <div className="flex justify-between items-center py-4 border-y border-white/10 font-bold">
                        <span>Total Cost</span>
                        <span className="text-2xl">${(purchaseAmount * (project.pricePerTon || 0)).toLocaleString()}</span>
                    </div>

                    <Button
                        className="w-full"
                        size="lg"
                        onClick={handleBuy}
                        isLoading={processing}
                    >
                        Confirm Purchase
                    </Button>
                </div>
            </Modal>
        </div>
    );
};
