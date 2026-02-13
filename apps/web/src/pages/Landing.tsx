import React, { useEffect, useState } from 'react';
import { Button } from '../components/UI';
import { HeroAnimation } from '../components/HeroAnimation';
import { ArrowRight, Disc, CircleDot, Zap } from 'lucide-react';

export const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      // Find the main scroll container from Layout
      const container = document.getElementById('scroll-container');
      if (container) {
        setScrollY(container.scrollTop);
      }
    };

    const container = document.getElementById('scroll-container');
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* Scroll-Interactive Hero Animation - Fixed background */}
      <HeroAnimation scrollY={scrollY} />

      {/* Hero Section - Scrollable content */}
      <div className="relative min-h-screen flex flex-col justify-center items-center pointer-events-none">
        <div className="pointer-events-auto max-w-4xl mx-auto text-center z-10 relative px-4 py-20">
          <div className="inline-block mb-8 animate-zoom-in">
            <div className="border border-nothing-red/50 bg-black/40 px-4 py-1 rounded-full flex items-center space-x-2 backdrop-blur-md">
              <div className="w-2 h-2 bg-nothing-red rounded-full animate-pulse" />
              <span className="font-mono text-xs text-nothing-red uppercase tracking-widest">System Online</span>
            </div>
          </div>

          <h1 className="text-6xl md:text-9xl font-bold text-white mb-8 tracking-tighter leading-none mix-blend-difference" style={{ textShadow: '0 0 40px rgba(0,0,0,0.5)' }}>
            CARBON<span className="text-nothing-gray">.OS</span>
          </h1>

          <p className="text-xl md:text-2xl font-mono text-gray-300 mb-12 max-w-2xl mx-auto leading-relaxed bg-black/20 backdrop-blur-sm p-4 rounded-xl">
            The decentralized protocol for transparent environmental assets.
            <br className="hidden md:block" />
            <span className="text-white">Verify. Trade. Offset.</span>
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <Button size="lg" onClick={onGetStarted} className="group shadow-[0_0_20px_rgba(215,25,33,0.3)]">
              Initialize <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button size="lg" variant="outline" onClick={onGetStarted} className="bg-black/40 backdrop-blur-md">
              Read Whitepaper
            </Button>
          </div>
        </div>
      </div>

      {/* Feature Grid - Scrollable content below hero */}
      <div className="relative z-10 bg-gradient-to-b from-transparent via-black/90 to-black pointer-events-auto">
        <div className="max-w-6xl mx-auto px-4 py-32">
          {/* Value Props */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mb-40">
            {[
              { title: "Direct.", desc: "Peer-to-peer trading. No middlemen.", icon: Zap },
              { title: "Verified.", desc: "On-chain proof of sequestration.", icon: CircleDot },
              { title: "Liquid.", desc: "Instant settlement & deep pools.", icon: Disc }
            ].map((item, i) => (
              <div key={i} className="border-t border-white/20 pt-6 hover:border-nothing-red transition-colors group cursor-pointer bg-black/60 hover:bg-black/80 p-8 rounded-xl backdrop-blur-lg">
                <item.icon className="w-8 h-8 text-gray-400 mb-4 group-hover:text-white transition-colors" />
                <h3 className="text-3xl font-bold text-white mb-2">{item.title}</h3>
                <p className="font-mono text-sm text-gray-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* How It Works Section */}
          <div className="mb-40">
            <h2 className="text-4xl md:text-5xl font-bold mb-16 text-center">PROTOCOL FLOW</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
              {/* Connector Line */}
              <div className="hidden md:block absolute top-12 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

              {[
                { step: "01", title: "Onboard", desc: "MSMEs verify identity & register projects." },
                { step: "02", title: "Validate", desc: "Validators audit & approve carbon tonnage." },
                { step: "03", title: "Mint", desc: "Credits minted as fractionalyized NFTs." },
                { step: "04", title: "Trade", desc: "Global access to liquid carbon markets." }
              ].map((item, i) => (
                <div key={i} className="relative bg-black/40 p-6 rounded-xl border border-white/5 backdrop-blur-sm group hover:border-nothing-red/50 transition-colors">
                  <div className="text-4xl font-mono font-bold text-white/10 mb-4 group-hover:text-nothing-red/20 transition-colors">{item.step}</div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-400 text-sm font-mono leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Protocol Metrics */}
          <div className="mb-40 border-y border-white/10 py-16">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
              {[
                { label: "Total TVL", value: "$42.5M" },
                { label: "Carbon Offset", value: "1.2M Tons" },
                { label: "Active Projects", value: "128" },
                { label: "Avg Price", value: "$32.40" }
              ].map((stat, i) => (
                <div key={i}>
                  <div className="text-4xl md:text-5xl font-bold mb-2 text-white">{stat.value}</div>
                  <div className="font-mono text-xs text-gray-500 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Ecosystem / CTA */}
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-3xl font-bold mb-6">Built for the future of Earth.</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">
              Join the network of developers, validators, and organizations building the transparent carbon economy.
            </p>
            <Button size="lg" onClick={onGetStarted} className="bg-white text-black hover:bg-gray-200">
              Start Building
            </Button>
          </div>

          {/* Footer */}
          <footer className="border-t border-white/10 pt-12 flex flex-col md:flex-row justify-between items-start md:items-center text-sm font-mono text-gray-600">
            <div>
              <span className="text-white font-bold mr-2">CARBON.OS</span>
              <span>© 2026</span>
            </div>
            <div className="flex gap-8 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Docs</a>
              <a href="#" className="hover:text-white transition-colors">Governance</a>
              <a href="#" className="hover:text-white transition-colors">Twitter</a>
              <a href="#" className="hover:text-white transition-colors">Discord</a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};

