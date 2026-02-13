import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Input } from '../components/UI';
import { PageHeader } from '../components/ui/PageHeader';
import { Flame, ArrowRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const RetireCredits: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<'select' | 'details' | 'confirm' | 'success'>('select');
    const [amount, setAmount] = useState(1);
    const [loading, setLoading] = useState(false);

    const handleRetire = async () => {
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setStep('success');
            toast.success('Credits successfully retired!');
        }, 2000);
    };

    if (step === 'success') {
        return (
            <div className="h-full flex flex-col items-center justify-center text-center animate-zoom-in">
                <div className="w-24 h-24 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mb-8 border border-green-500/50">
                    <CheckCircle2 className="w-12 h-12" />
                </div>
                <h2 className="text-4xl font-bold mb-4">Retirement Confirmed</h2>
                <p className="text-gray-400 mb-8 max-w-md">
                    {amount} tons have been permanently removed from circulation. Your retirement certificate has been minted on-chain.
                </p>
                <div className="flex gap-4">
                    <Button onClick={() => navigate('/dashboard')}>Return to Dashboard</Button>
                    <Button variant="outline">View Certificate</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto pb-20">
            <PageHeader
                title="Retire Credits"
                subtitle="Permanently remove carbon credits from circulation"
                breadcrumbs={[
                    { label: 'Dashboard', path: '/dashboard' },
                    { label: 'Retire' }
                ]}
            />

            {/* Progress Stepper */}
            <div className="flex justify-between mb-12 relative">
                <div className="absolute top-1/2 left-0 w-full h-px bg-white/10 -z-10" />
                {['Select Credits', 'Add Details', 'Confirm'].map((label, i) => {
                    const isActive = ['select', 'details', 'confirm'].indexOf(step) >= i;
                    const isCurrent = ['select', 'details', 'confirm'].indexOf(step) === i;
                    return (
                        <div key={label} className={`flex flex-col items-center gap-2 ${isActive ? 'text-white' : 'text-gray-600'}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${isCurrent ? 'bg-nothing-red border-nothing-red' :
                                isActive ? 'bg-black border-white text-white' : 'bg-black border-gray-800 text-gray-600'
                                }`}>
                                {i + 1}
                            </div>
                            <span className="text-xs font-mono uppercase">{label}</span>
                        </div>
                    );
                })}
            </div>

            <Card className="p-8">
                {step === 'select' && (
                    <div className="space-y-6 animate-fade-in">
                        <h3 className="text-xl font-bold">Select Assets to Retire</h3>
                        <div className="p-4 border border-nothing-red/50 bg-nothing-red/5 rounded-xl flex justify-between items-center cursor-pointer">
                            <div>
                                <div className="font-bold">Amazon Reforestation Project</div>
                                <div className="text-xs font-mono text-gray-400">Vintage 2024 • Available: 150 Tons</div>
                            </div>
                            <div className="w-4 h-4 rounded-full bg-nothing-red shadow-[0_0_10px_rgba(215,25,33,0.5)]" />
                        </div>

                        <div className="pt-4">
                            <label className="block text-sm font-mono text-gray-500 mb-2">AMOUNT TO RETIRE</label>
                            <Input
                                type="number"
                                value={amount}
                                onChange={(e: any) => setAmount(e.target.value)}
                                placeholder="0.00"
                            />
                        </div>

                        <Button onClick={() => setStep('details')} className="w-full">
                            Continue <ArrowRight className="ml-2 w-4 h-4" />
                        </Button>
                    </div>
                )}

                {step === 'details' && (
                    <div className="space-y-6 animate-fade-in">
                        <h3 className="text-xl font-bold">Retirement Details</h3>
                        <Input label="Beneficiary Name" placeholder="e.g. Acme Corp" />
                        <Input label="Retirement Reason" placeholder="e.g. Offsetting Q1 2026 Emissions" />
                        <div className="flex gap-4 pt-4">
                            <Button variant="outline" onClick={() => setStep('select')}>Back</Button>
                            <Button onClick={() => setStep('confirm')} className="flex-1">Review</Button>
                        </div>
                    </div>
                )}

                {step === 'confirm' && (
                    <div className="space-y-8 animate-fade-in">
                        <div className="text-center p-8 bg-red-900/10 rounded-xl border border-red-500/20">
                            <Flame className="w-12 h-12 text-nothing-red mx-auto mb-4" />
                            <h3 className="text-2xl font-bold text-white mb-2">You are burning {amount} Tons</h3>
                            <p className="text-sm text-gray-400">This action is irreversible. The credits will be permanently destroyed.</p>
                        </div>

                        <Button
                            size="lg"
                            className="w-full bg-nothing-red hover:bg-red-600"
                            onClick={handleRetire}
                            isLoading={loading}
                        >
                            Confirm Retirement
                        </Button>
                        <Button variant="ghost" className="w-full" onClick={() => setStep('details')}>Cancel</Button>
                    </div>
                )}
            </Card>
        </div>
    );
};
