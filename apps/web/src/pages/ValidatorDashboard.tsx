import React, { useEffect, useState } from 'react';
import { User, Project } from '../types';


import { api } from '../services/api';
import { Button, Card } from '../components/UI';
import { PageHeader } from '../components/ui/PageHeader';
import { DataTable } from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { Modal } from '../components/ui/Modal';
import { CheckCircle, XCircle, Eye, FileText, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

export const ValidatorDashboard: React.FC<{ user: User }> = ({ user: _user }) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        loadProjects();
    }, []);

    const loadProjects = async () => {
        setLoading(true);
        try {
            const data = await api.getProjects();
            // Filter for pending projects only
            setProjects(data.filter((p: Project) => p.status === 'pending_validation'));
        } catch (err) {
            toast.error('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        if (!selectedProject) return;

        setActionLoading(true);
        try {
            // await api.approveProject(selectedProject.id);
            toast.success(`Project "${selectedProject.title}" approved`);
            setSelectedProject(null);
            loadProjects();
        } catch (err) {
            toast.error('Failed to approve project');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedProject) return;

        const reason = prompt('Please provide a reason for rejection:');
        if (!reason) return;

        setActionLoading(true);
        try {
            // await api.rejectProject(selectedProject.id, reason);
            toast.success(`Project "${selectedProject.title}" rejected`);
            setSelectedProject(null);
            loadProjects();
        } catch (err) {
            toast.error('Failed to reject project');
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner text="Loading review queue..." />;
    }

    return (
        <div className="pb-20">
            <PageHeader
                title="REVIEW QUEUE"
                subtitle="Validate carbon credit projects"
                breadcrumbs={[
                    { label: 'Dashboard' },
                    { label: 'Validator' }
                ]}
            />

            {projects.length === 0 ? (
                <EmptyState
                    icon={FileText}
                    title="No Pending Projects"
                    description="There are no projects waiting for validation at this time."
                />
            ) : (
                <Card className="overflow-hidden">
                    <DataTable
                        columns={[
                            {
                                key: 'title',
                                label: 'Project',
                                render: (p: Project) => (
                                    <div>
                                        <div className="font-bold">{p.title}</div>
                                        <div className="text-xs text-gray-500 font-mono">{p.type}</div>
                                    </div>
                                )
                            },
                            {
                                key: 'location',
                                label: 'Location',
                                render: (p: Project) => (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-gray-500" />
                                        <span>{p.location}</span>
                                    </div>
                                )
                            },
                            {
                                key: 'tonnage',
                                label: 'Tonnage',
                                align: 'right',
                                render: (p: Project) => `${p.tonnage} T`
                            },
                            {
                                key: 'pricePerTon',
                                label: 'Price/Ton',
                                align: 'right',
                                render: (p: Project) => `$${p.pricePerTon}`
                            },
                            {
                                key: 'status',
                                label: 'Status',
                                render: (p: Project) => <StatusBadge status={p.status} />
                            },
                            {
                                key: 'action',
                                label: '',
                                align: 'right',
                                render: (p: Project) => (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedProject(p);
                                        }}
                                    >
                                        <Eye className="w-4 h-4" />
                                    </Button>
                                )
                            }
                        ]}
                        data={projects}
                        onRowClick={(p) => setSelectedProject(p)}
                    />
                </Card>
            )}

            {/* Project Detail Modal */}
            <Modal
                isOpen={!!selectedProject}
                onClose={() => setSelectedProject(null)}
                title="Project Review"
                size="lg"
            >
                {selectedProject && (
                    <div className="space-y-6">
                        {/* Project Info */}
                        <div className="grid grid-cols-2 gap-6">
                            <div>
                                <label className="font-mono text-xs text-gray-500 uppercase block mb-2">Project Name</label>
                                <p className="text-lg font-bold">{selectedProject.title}</p>
                            </div>
                            <div>
                                <label className="font-mono text-xs text-gray-500 uppercase block mb-2">Type</label>
                                <p className="text-lg">{selectedProject.type}</p>
                            </div>
                            <div>
                                <label className="font-mono text-xs text-gray-500 uppercase block mb-2">Location</label>
                                <p className="flexitems-center gap-2">
                                    <MapPin className="w-4 h-4 inline text-gray-500" />
                                    {selectedProject.location}
                                </p>
                            </div>
                            <div>
                                <label className="font-mono text-xs text-gray-500 uppercase block mb-2">Status</label>
                                <StatusBadge status={selectedProject.status} />
                            </div>
                        </div>

                        {/* Metrics */}
                        <div className="grid grid-cols-3 gap-4 p-4 bg-white/5 rounded-xl">
                            <div>
                                <div className="text-2xl font-bold">{selectedProject.tonnage} T</div>
                                <div className="font-mono text-xs text-gray-500">Total Tonnage</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">${selectedProject.pricePerTon}</div>
                                <div className="font-mono text-xs text-gray-500">Price per Ton</div>
                            </div>
                            <div>
                                <div className="text-2xl font-bold">${(selectedProject.tonnage * (selectedProject.pricePerTon || 0)).toLocaleString()}</div>
                                <div className="font-mono text-xs text-gray-500">Total Value</div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="font-mono text-xs text-gray-500 uppercase block mb-2">Description</label>
                            <p className="text-sm leading-relaxed">{selectedProject.description || 'No description provided.'}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-4 pt-4 border-t border-white/10">
                            <Button
                                variant="outline"
                                className="flex-1 border-green-500/50 text-green-400 hover:bg-green-500/10"
                                onClick={handleApprove}
                                isLoading={actionLoading}
                                icon={<CheckCircle className="w-4 h-4" />}
                            >
                                Approve Project
                            </Button>
                            <Button
                                variant="outline"
                                className="flex-1 border-red-500/50 text-red-400 hover:bg-red-500/10"
                                onClick={handleReject}
                                isLoading={actionLoading}
                                icon={<XCircle className="w-4 h-4" />}
                            >
                                Reject Project
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};
