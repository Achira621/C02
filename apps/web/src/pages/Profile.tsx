import React, { useState } from 'react';
import { User } from '../types';
import { Button, Card, Input } from '../components/UI';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { User as UserIcon, Mail, Building2, MapPin, Bell, Shield, Key, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export const Profile: React.FC<{ user: User; onLogout: () => void }> = ({ user, onLogout }) => {
    const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'notifications'>('profile');
    const [editing, setEditing] = useState(false);

    const [formData, setFormData] = useState({
        name: user.name,
        email: 'user@example.com',
        company: 'Acme Corp',
        location: 'San Francisco, CA'
    });

    const handleSave = () => {
        toast.success('Profile updated successfully');
        setEditing(false);
    };

    return (
        <div className="pb-20">
            <PageHeader
                title="Account Settings"
                subtitle="Manage your profile and preferences"
                breadcrumbs={[
                    { label: 'Dashboard', path: '/dashboard' },
                    { label: 'Profile' }
                ]}
                action={
                    <Button variant="outline" onClick={onLogout} icon={<LogOut className="w-4 h-4" />}>
                        Sign Out
                    </Button>
                }
            />

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                <StatCard
                    title="Account Type"
                    value={user.role?.toUpperCase() || 'USER'}
                    subtitle="Current role"
                    icon={UserIcon}
                />
                <StatCard
                    title="Balance"
                    value={`$${user.balance.toLocaleString()}`}
                    subtitle="Available funds"
                />
                <StatCard
                    title="Carbon Credits"
                    value={`${user.carbonCredits} T`}
                    subtitle="Total holdings"
                />
                <StatCard
                    title="Member Since"
                    value="Jan 2026"
                    subtitle="Account age"
                />
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8 border-b border-white/10">
                {[
                    { id: 'profile', label: 'Profile', icon: UserIcon },
                    { id: 'security', label: 'Security', icon: Shield },
                    { id: 'notifications', label: 'Notifications', icon: Bell }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-4 py-3 font-mono text-sm border-b-2 transition-colors ${activeTab === tab.id
                            ? 'border-nothing-red text-white'
                            : 'border-transparent text-gray-500 hover:text-white'
                            }`}
                    >
                        <tab.icon className="w-4 h-4" />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <Card className="p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-xl font-bold">Personal Information</h3>
                        {!editing ? (
                            <Button onClick={() => setEditing(true)}>Edit Profile</Button>
                        ) : (
                            <div className="flex gap-3">
                                <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
                                <Button onClick={handleSave}>Save Changes</Button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-mono text-gray-500 mb-2 uppercase">Full Name</label>
                            {editing ? (
                                <Input
                                    value={formData.name}
                                    onChange={(e: any) => setFormData({ ...formData, name: e.target.value })}
                                />
                            ) : (
                                <div className="p-3 bg-white/5 rounded-lg">{formData.name}</div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-mono text-gray-500 mb-2 uppercase">Email</label>
                            {editing ? (
                                <Input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e: any) => setFormData({ ...formData, email: e.target.value })}
                                />
                            ) : (
                                <div className="p-3 bg-white/5 rounded-lg flex items-center gap-2">
                                    <Mail className="w-4 h-4 text-gray-400" />
                                    {formData.email}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-mono text-gray-500 mb-2 uppercase">Company</label>
                            {editing ? (
                                <Input
                                    value={formData.company}
                                    onChange={(e: any) => setFormData({ ...formData, company: e.target.value })}
                                />
                            ) : (
                                <div className="p-3 bg-white/5 rounded-lg flex items-center gap-2">
                                    <Building2 className="w-4 h-4 text-gray-400" />
                                    {formData.company}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-mono text-gray-500 mb-2 uppercase">Location</label>
                            {editing ? (
                                <Input
                                    value={formData.location}
                                    onChange={(e: any) => setFormData({ ...formData, location: e.target.value })}
                                />
                            ) : (
                                <div className="p-3 bg-white/5 rounded-lg flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-gray-400" />
                                    {formData.location}
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
                <div className="space-y-6">
                    <Card className="p-8">
                        <h3 className="text-xl font-bold mb-6">Change Password</h3>
                        <div className="space-y-4 max-w-md">
                            <Input label="Current Password" type="password" />
                            <Input label="New Password" type="password" />
                            <Input label="Confirm New Password" type="password" />
                            <Button className="w-full">Update Password</Button>
                        </div>
                    </Card>

                    <Card className="p-8">
                        <h3 className="text-xl font-bold mb-6">Two-Factor Authentication</h3>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-gray-300 mb-2">Add an extra layer of security to your account</p>
                                <p className="text-sm text-gray-500">Protect your account with 2FA via authenticator app</p>
                            </div>
                            <Button variant="outline">Enable 2FA</Button>
                        </div>
                    </Card>

                    <Card className="p-8">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <Key className="w-5 h-5" />
                            API Keys
                        </h3>
                        <p className="text-gray-400 mb-6 text-sm">Manage API keys for programmatic access</p>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                                <div>
                                    <div className="font-mono text-sm">sk_live_••••••••••••4a2b</div>
                                    <div className="text-xs text-gray-500 mt-1">Created Jan 15, 2026</div>
                                </div>
                                <Button size="sm" variant="outline" className="text-red-400 border-red-500/50">Revoke</Button>
                            </div>
                        </div>
                        <Button variant="outline" className="mt-4">Generate New Key</Button>
                    </Card>
                </div>
            )}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (
                <Card className="p-8">
                    <h3 className="text-xl font-bold mb-6">Notification Preferences</h3>
                    <div className="space-y-6">
                        {[
                            { title: 'Project Updates', desc: 'Notifications about your submitted projects' },
                            { title: 'Market Alerts', desc: 'Price changes and new listings' },
                            { title: 'Subscription Billing', desc: 'Billing reminders and receipts' },
                            { title: 'Security Alerts', desc: 'Login attempts and account changes' }
                        ].map((item, i) => (
                            <div key={i} className="flex items-start justify-between py-4 border-b border-white/5 last:border-0">
                                <div>
                                    <div className="font-bold mb-1">{item.title}</div>
                                    <div className="text-sm text-gray-400">{item.desc}</div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" defaultChecked={i < 2} className="sr-only peer" />
                                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-nothing-red"></div>
                                </label>
                            </div>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
};
