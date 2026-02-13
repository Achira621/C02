import React, { useEffect, useRef, useState } from 'react';

export const HeroAnimation: React.FC<{ scrollY: number }> = ({ scrollY }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [images, setImages] = useState<HTMLImageElement[]>([]);
    const [loaded, setLoaded] = useState(false);

    // Load images on mount
    useEffect(() => {
        const loadImages = async () => {
            // Use Vite's glob import to get all images
            const modules = import.meta.glob('/src/assets/hero-sequence/*.jpg', { eager: true, as: 'url' });

            const sortedKeys = Object.keys(modules).sort((a, b) => {
                // Extract number from filename "ezgif-frame-001.jpg"
                const numA = parseInt(a.match(/(\d+)\.jpg$/)?.[1] || '0');
                const numB = parseInt(b.match(/(\d+)\.jpg$/)?.[1] || '0');
                return numA - numB;
            });

            const loadedImages: HTMLImageElement[] = [];
            let loadCount = 0;

            for (const key of sortedKeys) {
                const img = new Image();
                img.src = modules[key];
                await new Promise((resolve) => {
                    img.onload = resolve;
                    // Continue even if error to avoid hanging
                    img.onerror = resolve;
                });
                loadedImages.push(img);
                loadCount++;
            }

            setImages(loadedImages);
            setLoaded(true);
        };

        loadImages();
    }, []);

    // Draw frame based on scroll
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !loaded || images.length === 0) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size to window size (or parent)
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        // Calculate frame index based on scroll
        // One full screen height scroll = full animation sequence?
        // Or loop it? Let's map 0-1000px scroll to 0-40 frames.
        const maxScroll = window.innerHeight * 1.5;
        const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

        // Reverse or forward? Usually scroll down -> animation progresses
        const frameIndex = Math.min(
            Math.floor(progress * (images.length - 1)),
            images.length - 1
        );

        const img = images[frameIndex];

        // "Contain" or "Cover" logic for drawing image
        // The frames are likely 16:9. We want 'cover'.
        const scale = Math.max(canvas.width / img.width, canvas.height / img.height);
        const x = (canvas.width / 2) - (img.width / 2) * scale;
        const y = (canvas.height / 2) - (img.height / 2) * scale;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Apply filters matching "Nothing" aesthetic (grayscale, contrast)
        ctx.filter = 'grayscale(100%) contrast(1.1) brightness(1.2)';

        ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

        // Apply Red Overlay similar to original video
        ctx.filter = 'none';
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; // Reduced darkness
        ctx.fillRect(0, 0, canvas.width, canvas.height);

    }, [scrollY, loaded, images]); // Redraw when scrollY changes

    return (
        <div className="fixed inset-0 z-0 pointer-events-none bg-black">
            <canvas
                ref={canvasRef}
                className="w-full h-full"
            />
            {/* Aesthetic Overlays from UI.tsx */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-40" />
            <div className="absolute inset-0 bg-nothing-red mix-blend-overlay opacity-10" />
            <div className="absolute inset-0 bg-noise opacity-20 mix-blend-soft-light" />
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.2 }} />
        </div>
    );
};
