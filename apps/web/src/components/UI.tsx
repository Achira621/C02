import React, { ReactNode, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

// --- HERO VIDEO (SCROLL INTERACTIVE) ---
export const HeroVideo: React.FC<{ scrollY: number }> = ({ scrollY }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Ensure video plays even if autoPlay fails initially
    if (videoRef.current) {
      videoRef.current.play().catch(error => {
        console.error("Video play failed:", error);
      });
    }
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-black">
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        className="absolute top-1/2 left-1/2 min-w-full min-h-full object-cover transition-transform duration-75 ease-out"
        style={{
          transform: `translate(-50%, -50%) scale(${1 + scrollY * 0.0005})`,
          opacity: Math.max(0, 1 - scrollY * 0.0015),
          filter: `grayscale(100%) contrast(1.2) brightness(0.8) blur(${scrollY * 0.01}px)`
        }}
      >
        <source src="https://assets.mixkit.co/videos/preview/mixkit-abstract-technology-network-lines-and-dots-2736-large.mp4" type="video/mp4" />
      </video>

      {/* Red Overlay/Tint for "Nothing" Aesthetic */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-80" />
      <div className="absolute inset-0 bg-nothing-red mix-blend-overlay opacity-20" />

      {/* Grid Overlay */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30 mix-blend-soft-light" />
      <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.3 }} />
    </div>
  );
};

// --- INTERACTIVE BACKGROUND (DOTS) ---
export const InteractiveBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const dots: { x: number, y: number, basePath: number }[] = [];
    const spacing = 40;

    for (let x = 0; x < width; x += spacing) {
      for (let y = 0; y < height; y += spacing) {
        dots.push({ x, y, basePath: 1 });
      }
    }

    let mouseX = -1000;
    let mouseY = -1000;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      dots.forEach(dot => {
        const dx = mouseX - dot.x;
        const dy = mouseY - dot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 200;

        let radius = 1;
        let color = '#333';

        if (distance < maxDist) {
          const scale = 1 + (maxDist - distance) / 20;
          radius = Math.min(scale, 4);
          if (distance < 50) color = '#D71921'; // Red highlight
          else color = '#666';
        }

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    const animId = requestAnimationFrame(animate);

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 opacity-40 pointer-events-none" />;
};

// --- BUTTON ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  isLoading?: boolean;
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  isLoading,
  size = 'md',
  className = '',
  icon,
  ...props
}) => {
  const baseStyles = "relative overflow-hidden inline-flex items-center justify-center font-mono font-medium transition-all duration-200 focus:outline-none uppercase tracking-wider group";

  const variants = {
    primary: "bg-nothing-red text-white hover:bg-red-600 rounded-full",
    secondary: "bg-nothing-gray text-white hover:bg-white hover:text-black rounded-full",
    outline: "bg-transparent text-white border border-white/30 hover:border-white hover:bg-white/5 rounded-full",
    ghost: "bg-transparent text-gray-500 hover:text-white rounded-lg",
    danger: "bg-transparent text-red-500 border border-red-500/50 hover:bg-red-500/10 rounded-full",
  };

  const sizes = {
    sm: "px-4 py-1.5 text-xs",
    md: "px-6 py-3 text-sm",
    lg: "px-8 py-4 text-base",
  };

  // Generate random particles for the button
  const particles = Array.from({ length: 6 }).map((_) => ({
    left: `${Math.random() * 80 + 10}%`,
    delay: `${Math.random() * 0.5}s`,
    duration: `${0.8 + Math.random() * 0.5}s`
  }));

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {/* Button Particles on Hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        {particles.map((p, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/40 rounded-sm animate-particle-rise"
            style={{
              left: p.left,
              bottom: '0',
              animationDelay: p.delay,
              animationDuration: p.duration
            }}
          />
        ))}
      </div>

      {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : icon && <span className="mr-2 group-hover:scale-110 transition-transform duration-300 relative z-10">{icon}</span>}
      <span className="relative z-10">{children}</span>
    </button>
  );
};

// --- BENTO WIDGET ---
export const BentoCard: React.FC<{ children: ReactNode; className?: string; title?: string }> = ({
  children,
  className = '',
  title
}) => (
  <div className={`relative bg-black/60 backdrop-blur-md border border-white/10 rounded-[2rem] p-6 transition-all duration-300 hover:border-white/20 hover:bg-white/5 overflow-hidden group ${className}`}>
    <div className="absolute inset-0 bg-noise opacity-20 pointer-events-none" />
    {title && <div className="font-mono text-[10px] text-gray-500 uppercase mb-4 tracking-widest">{title}</div>}
    <div className="relative z-10 h-full">{children}</div>
    {/* Hover glow */}
    <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/5 to-transparent rotate-45 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
  </div>
);

// --- CARD (Standard) ---
export const Card: React.FC<{ children: ReactNode; className?: string; hoverEffect?: boolean }> = ({
  children,
  className = '',
  hoverEffect = true
}) => (
  <div className={`relative bg-black border border-white/10 p-6 transition-all duration-300 ${hoverEffect ? 'hover:border-white/40' : ''} ${className}`}>
    <div className="absolute top-0 left-0 w-2 h-2 border-l border-t border-white/30" />
    <div className="absolute top-0 right-0 w-2 h-2 border-r border-t border-white/30" />
    <div className="absolute bottom-0 left-0 w-2 h-2 border-l border-b border-white/30" />
    <div className="absolute bottom-0 right-0 w-2 h-2 border-r border-b border-white/30" />
    <div className="relative z-10 h-full">{children}</div>
  </div>
);

// --- INPUT ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => (
  <div className="w-full group">
    {label && <label className="block text-xs font-mono uppercase tracking-widest text-gray-500 mb-2 group-focus-within:text-nothing-red transition-colors">{label}</label>}
    <input
      className={`w-full bg-black/50 border-b border-white/20 px-2 py-3 text-white font-mono placeholder-gray-700 focus:outline-none focus:border-nothing-red transition-colors ${className}`}
      {...props}
    />
    {error && <p className="text-nothing-red text-xs mt-1 font-mono">{error}</p>}
  </div>
);

// --- RETRO SLIDER ---
interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}
export const RetroSlider: React.FC<SliderProps> = ({ label, ...props }) => (
  <div className="w-full">
    {label && <div className="flex justify-between mb-2 font-mono text-xs uppercase tracking-widest text-gray-500">
      <span>{label}</span>
      <span className="text-white">{props.value}</span>
    </div>}
    <div className="relative h-6 flex items-center">
      <input type="range" className="w-full z-10 opacity-0 cursor-pointer absolute" {...props} />
      {/* Custom visual track */}
      <div className="w-full h-1 bg-gray-800 rounded-full overflow-hidden absolute">
        <div
          className="h-full bg-nothing-red"
          style={{ width: `${((Number(props.value) - Number(props.min || 0)) / (Number(props.max || 100) - Number(props.min || 0))) * 100}%` }}
        />
      </div>
      {/* Custom thumb visual */}
      <div
        className="w-4 h-4 bg-black border-2 border-nothing-red rounded-full absolute shadow-[0_0_10px_rgba(215,25,33,0.5)] transition-all pointer-events-none"
        style={{ left: `calc(${((Number(props.value) - Number(props.min || 0)) / (Number(props.max || 100) - Number(props.min || 0))) * 100}% - 8px)` }}
      />
    </div>
  </div>
);

// --- BADGE ---
export const Badge: React.FC<{ children: ReactNode; variant?: 'success' | 'warning' | 'neutral' | 'error', className?: string }> = ({ children, variant = 'neutral', className = '' }) => {
  const styles = {
    success: "text-white bg-green-900/50 border-green-500/50",
    warning: "text-black bg-yellow-500 border-yellow-500",
    error: "text-white bg-nothing-red border-nothing-red",
    neutral: "text-gray-400 bg-white/5 border-white/10",
  };
  return (
    <span className={`px-3 py-1 text-[10px] font-mono uppercase tracking-widest border rounded-full ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};

// --- LOGO ---
export const Logo: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`font-mono font-bold text-2xl tracking-tighter flex items-center select-none ${className}`}>
    <div className="flex flex-col leading-none">
      <span className="text-white text-lg">C02</span>
      <span className="text-nothing-red text-[10px] tracking-[0.2em] uppercase">Market</span>
    </div>
  </div>
);
