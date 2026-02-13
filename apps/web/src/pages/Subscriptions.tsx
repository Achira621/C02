import React, { useState } from 'react';
import { User } from '../types';
import { Button, Card } from '../components/UI';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { Modal } from '../components/ui/Modal';
import { Check, Calendar, CreditCard, Zap, Leaf } from 'lucide-react';
import toast from 'react-hot-toast';

interface Plan {
    id: string;
    name: string;
    price: number;
    tonnage: number;
    interval: 'monthly' | 'quarterly' | 'annual';
    features: string[];
    popular?: boolean;
}

const PLANS: Plan[] = [
    {
        id: 'starter',
        name: 'Starter',
        price: 99,
        tonnage: 5,
        interval: 'monthly',
        features: ['5 tons/month', 'Basic reporting', 'Email support']
    },
    {
        id: 'business',
        name: 'Business',
        price: 299,
        tonnage: 20,
        interval: 'monthly',
        features: ['20 tons/month', 'Advanced analytics', 'Priority support', 'API access'],
        popular: true
    },
    {
        id: 'enterprise',
        name: 'Enterprise',
        price: 999,
        tonnage: 100,
        interval: 'monthly',
        features: ['100 tons/month', 'Custom reporting', 'Dedicated account manager', 'White-label options']
    }
];

export const Subscriptions: React.FC<{ user: User }> = ({ user: _user }) => {
    const [activePlan, setActivePlan] = useState<string | null>('business');
    const [showCheckout, setShowCheckout] = useState(false);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

    const handleSubscribe = (plan: Plan) => {
        setSelectedPlan(plan);
        setShowCheckout(true);
    };

    const handleConfirmSubscription = () => {
        if (!selectedPlan) return;

        // Simulate API call
        setTimeout(() => {
            setActivePlan(selectedPlan.id);
            setShowCheckout(false);
            toast.success(`Subscribed to ${selectedPlan.name} plan!`);
        }, 1000);
    };

    const handleCancelSubscription = () => {
        if (window.confirm('Are you sure you want to cancel your subscription?')) {
            setActivePlan(null);
            toast.success('Subscription cancelled');
        }
    };

    return (
        <div className="pb-20">
            <PageHeader
                title="Subscriptions"
                subtitle="Automate your carbon neutrality with recurring offsets"
                breadcrumbs={[
                    { label: 'Dashboard', path: '/dashboard' },
                    { label: 'Subscriptions' }
                ]}
            />

            {/* Current Plan Summary */}
            {activePlan && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <StatCard
                        title="Current Plan"
                        value={PLANS.find(p => p.id === activePlan)?.name || 'None'}
                        subtitle="Active subscription"
                        icon={Zap}
                    />
                    <StatCard
                        title="Monthly Offset"
                        value={`${PLANS.find(p => p.id === activePlan)?.tonnage || 0} T`}
                        subtitle="CO₂ neutralized"
                        icon={Leaf}
                    />
                    <StatCard
                        title="Next Billing"
                        value="Feb 15"
                        subtitle="$299.00"
                        icon={Calendar}
                    />
                </div>
            )}

            {/* Plans Grid */}
            <div className="mb-12">
                <h2 className="text-2xl font-bold mb-8">Available Plans</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {PLANS.map((plan) => {
                        const isActive = activePlan === plan.id;
                        return (
                            <Card
                                key={plan.id}
                                className={`p-8 relative ${plan.popular ? 'border-nothing-red' : ''} ${isActive ? 'bg-white/5' : ''}`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-nothing-red px-4 py-1 rounded-full text-xs font-mono uppercase">
                                        Most Popular
                                    </div>
                                )}

                                {isActive && (
                                    <div className="absolute top-4 right-4 bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-xs font-mono uppercase border border-green-500/50">
                                        Active
                                    </div>
                                )}

                                <div className="mb-6">
                                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-bold">${plan.price}</span>
                                        <span className="text-gray-500 font-mono text-sm">/{plan.interval}</span>
                                    </div>
                                </div>

                                <div className="mb-8">
                                    <div className="text-gray-400 font-mono text-sm mb-4">{plan.tonnage} tons CO₂/month</div>
                                    <ul className="space-y-3">
                                        {plan.features.map((feature, i) => (
                                            <li key={i} className="flex items-start gap-2 text-sm">
                                                <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                {isActive ? (
                                    <Button
                                        variant="outline"
                                        className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10"
                                        onClick={handleCancelSubscription}
                                    >
                                        Cancel Plan
                                    </Button>
                                ) : (
                                    <Button
                                        className="w-full"
                                        variant={plan.popular ? 'primary' : 'outline'}
                                        onClick={() => handleSubscribe(plan)}
                                    >
                                        {activePlan ? 'Switch Plan' : 'Subscribe'}
                                    </Button>
                                )}
                            </Card>
                        );
                    })}
                </div>
            </div>

            {/* Billing History */}
            <Card className="p-8">
                <h3 className="text-xl font-bold mb-6">Billing History</h3>
                <div className="space-y-4">
                    {[
                        { date: 'Jan 15, 2026', amount: '$299.00', status: 'Paid', invoice: '#INV-001' },
                        { date: 'Dec 15, 2025', amount: '$299.00', status: 'Paid', invoice: '#INV-002' },
                        { date: 'Nov 15, 2025', amount: '$299.00', status: 'Paid', invoice: '#INV-003' }
                    ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-4 border-b border-white/5 last:border-0">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center">
                                    <CreditCard className="w-5 h-5 text-gray-400" />
                                </div>
                                <div>
                                    <div className="font-mono text-sm text-gray-500">{item.invoice}</div>
                                    <div className="text-sm">{item.date}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="font-bold">{item.amount}</div>
                                <div className="text-green-500 text-sm font-mono">{item.status}</div>
                                <Button size="sm" variant="ghost">Download</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Checkout Modal */}
            <Modal
                isOpen={showCheckout}
                onClose={() => setShowCheckout(false)}
                title="Confirm Subscription"
            >
                {selectedPlan && (
                    <div className="space-y-6">
                        <div className="p-6 bg-white/5 rounded-xl">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <h4 className="text-xl font-bold">{selectedPlan.name} Plan</h4>
                                    <p className="text-sm text-gray-400 mt-1">{selectedPlan.tonnage} tons CO₂/{selectedPlan.interval}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-bold">${selectedPlan.price}</div>
                                    <div className="text-xs text-gray-500 font-mono">per {selectedPlan.interval}</div>
                                </div>
                            </div>
                            <ul className="space-y-2 text-sm">
                                {selectedPlan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <Check className="w-4 h-4 text-green-500" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-4 bg-black/40 rounded-lg border border-white/10">
                                <CreditCard className="w-5 h-5 text-gray-400" />
                                <div className="flex-1">
                                    <div className="text-sm font-mono">•••• •••• •••• 4242</div>
                                    <div className="text-xs text-gray-500">Expires 12/28</div>
                                </div>
                                <Button size="sm" variant="ghost">Change</Button>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/10">
                            <div className="flex justify-between mb-2 text-sm">
                                <span className="text-gray-400">Subtotal</span>
                                <span>${selectedPlan.price}</span>
                            </div>
                            <div className="flex justify-between mb-4 text-sm">
                                <span className="text-gray-400">Tax</span>
                                <span>$0.00</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>${selectedPlan.price}</span>
                            </div>
                        </div>

                        <Button
                            className="w-full"
                            size="lg"
                            onClick={handleConfirmSubscription}
                        >
                            Confirm Subscription
                        </Button>
                        <p className="text-xs text-center text-gray-500">
                            You will be charged ${selectedPlan.price} {selectedPlan.interval}. Cancel anytime.
                        </p>
                    </div>
                )}
            </Modal>
        </div>
    );
};
