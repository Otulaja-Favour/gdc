'use client'
import { ArrowLeftCircle, ArrowRightCircle } from 'lucide-react';
import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Type Definitions ---
interface Slide {
    id: number;
    src: string;
    href: string;
    type?: 'image' | 'video';
}

interface ThreeDImageCarouselProps {
    /** The array of image data for the slider. */
    slides: Slide[];
    /** Number of visible items in the slider (3 or 5). Default is 5. */
    itemCount?: 3 | 5;
    /** Enables/Disables automatic sliding. Default is false. */
    autoplay?: boolean;
    /** Delay in seconds for autoplay. Default is 3. */
    delay?: number;
    /** Pauses autoplay when the mouse hovers over the slider. Default is true. */
    pauseOnHover?: boolean;
    /** Tailwind class for the main container (e.g., margins, padding). */
    className?: string;
}

// --- MINIMIZED CSS Styles (Only core 3D positioning and responsiveness remain) ---
const EMBEDDED_CSS = `
/* --- Cascade Slider Styles --- */

.cascade-slider_container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    margin: 0 auto;
    z-index: 20;
    user-select: none;
    -webkit-user-select: none;
    touch-action: pan-y;
    overflow: visible;
}

.cascade-slider_slides {
    position: relative;
    height: 100%;
}

.cascade-slider_item {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translateY(-50%) translateX(-50%) scale(0.3);
    transition: all 0.6s cubic-bezier(0.4, 0, 0.2, 1);
    opacity: 0;
    z-index: 1;
    cursor: grab;
}
.cascade-slider_item.now { cursor: default; }
.cascade-slider_item:active { cursor: grabbing; }

/* Slide Positioning */
.cascade-slider_item.next {
    left: 50%;
    transform: translateY(-50%) translateX(-120%) scale(0.6) rotateY(-20deg);
    opacity: 0.8;
    z-index: 4;
}
.cascade-slider_item.prev {
    left: 50%;
    transform: translateY(-50%) translateX(20%) scale(0.6) rotateY(20deg);
    opacity: 0.8;
    z-index: 4;
}
.cascade-slider_item.now {
    top: 50%;
    left: 50%;
    transform: translateY(-50%) translateX(-50%) scale(1);
    opacity: 1;
    z-index: 10;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.cascade-slider_item.now .relative {
    box-shadow: 0 40px 120px rgba(0,0,0,0.7), 0 0 40px rgba(59,130,246,0.2);
    border-radius: 20px;
    transition: all 0.4s ease;
}
.cascade-slider_item.now:hover {
    transform: translateY(-50%) translateX(-50%) scale(1.02);
    z-index: 30;
}
.cascade-slider_item.now:hover .relative {
    box-shadow: 0 50px 150px rgba(0,0,0,0.8), 0 0 60px rgba(59,130,246,0.4);
}

/* Arrows */
.cascade-slider_arrow {
    display: flex;
    align-items: center;
    justify-content: center;
    position: absolute;
    top: 50%;
    cursor: pointer;
    z-index: 50;
    transform: translate(0, -50%);
    width: 60px;
    height: 60px;
    transition: all 0.3s ease;
}
.cascade-slider_arrow-left  { left: 20px; }
.cascade-slider_arrow-right { right: 20px; }

/* ── Images & Media ──
   Center slide: never wider than 55vw or taller than 60vh
   This keeps it away from screen edges on all sizes            */
.cascade-slider_slides img,
.cascade-slider_slides video {
    display: block;
    border-radius: 20px;
    transition: filter 0.6s ease;
    width: 55vw;
    max-width: 55vw;
    max-height: 60vh;
    object-fit: contain;
}

.cascade-slider_item:not(.now) img,
.cascade-slider_item:not(.now) video {
    filter: grayscale(0.5) blur(3px);
    opacity: 0.5;
}

/* Tablet ≥ 768px */
@media screen and (min-width: 768px) {
    .cascade-slider_slides img,
    .cascade-slider_slides video {
        width: 50vw;
        max-width: 50vw;
        max-height: 62vh;
    }
    .cascade-slider_item.next { transform: translateY(-50%) translateX(-115%) scale(0.52) rotateY(-28deg); }
    .cascade-slider_item.prev { transform: translateY(-50%) translateX(15%) scale(0.52) rotateY(28deg); }
}

/* Desktop ≥ 1024px */
@media screen and (min-width: 1024px) {
    .cascade-slider_slides img,
    .cascade-slider_slides video {
        width: 44vw;
        max-width: 44vw;
        max-height: 65vh;
    }
    .cascade-slider_item.next { transform: translateY(-50%) translateX(-110%) scale(0.44) rotateY(-32deg); z-index: 4; }
    .cascade-slider_item.prev { transform: translateY(-50%) translateX(10%) scale(0.44) rotateY(32deg); z-index: 4; }
    .cascade-slider_arrow { width: 56px; height: 56px; }
    .cascade-slider_arrow-left  { left: 40px; }
    .cascade-slider_arrow-right { right: 40px; }
}

/* Large ≥ 1440px */
@media screen and (min-width: 1440px) {
    .cascade-slider_slides img,
    .cascade-slider_slides video {
        width: 38vw;
        max-width: 38vw;
        max-height: 68vh;
    }
}
`;


// --- Helper Function: Get Slide Classes ---
const getSlideClasses = (index: number, activeIndex: number, total: number, visibleCount: 3 | 5): string => {
    const diff = index - activeIndex;
    if (diff === 0) return 'now';
    if (diff === 1 || diff === -total + 1) return 'next';
    if (visibleCount === 5 && (diff === 2 || diff === -total + 2)) return 'next2';
    if (diff === -1 || diff === total - 1) return 'prev';
    if (visibleCount === 5 && (diff === -2 || diff === total - 2)) return 'prev2';
    return '';
};


// --- ThreeDImageCarousel Component Logic ---
export const ThreeDImageCarousel: React.FC<ThreeDImageCarouselProps> = ({
    slides,
    itemCount = 5,
    autoplay = false,
    delay = 3,
    pauseOnHover = true,
    className = '',
}) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const autoplayIntervalRef = useRef<number | null>(null);
    const total = slides.length;

    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const swipeThreshold = 50;

    const navigate = useCallback((direction: 'next' | 'prev') => {
        setActiveIndex(current => {
            if (direction === 'next') {
                return (current + 1) % total;
            } else {
                return (current - 1 + total) % total;
            }
        });
    }, [total]);

    const startAutoplay = useCallback(() => {
        if (autoplay && total > 1) {
            if (autoplayIntervalRef.current) {
                clearInterval(autoplayIntervalRef.current);
            }
            autoplayIntervalRef.current = window.setInterval(() => {
                navigate('next');
            }, delay * 1000);
        }
    }, [autoplay, delay, navigate, total]);

    const stopAutoplay = useCallback(() => {
        if (autoplayIntervalRef.current) {
            clearInterval(autoplayIntervalRef.current);
            autoplayIntervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        startAutoplay();
        return () => { stopAutoplay(); };
    }, [startAutoplay, stopAutoplay]);

    // Handler to stop autoplay on hover
    const handleMouseEnter = () => {
        if (autoplay && pauseOnHover) {
            stopAutoplay();
        }
    };

    // Handler to start autoplay on mouse exit AND handle drag cancellation
    const handleExit = (e: React.MouseEvent) => {
        // 1. Autoplay resume logic
        if (autoplay && pauseOnHover) {
            startAutoplay();
        }

        // 2. Drag cancellation logic (Equivalent to the removed onMouseLeaveDrag)
        if (isDragging) {
            handleEnd(e.clientX);
        }
    };

    // --- Touch/Mouse Drag Logic ---
    const handleStart = (clientX: number) => {
        setIsDragging(true);
        setStartX(clientX);
        stopAutoplay();
    };

    const handleEnd = (clientX: number) => {
        if (!isDragging) return;

        const distance = clientX - startX;

        if (Math.abs(distance) > swipeThreshold) {
            if (distance < 0) {
                navigate('next'); // Swipe left (negative distance) -> show next slide
            } else {
                navigate('prev'); // Swipe right (positive distance) -> show previous slide
            }
        }

        setIsDragging(false);
        setStartX(0);
        // Autoplay is resumed by the useEffect on state change or by handleExit/onMouseUp
    };

    const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX);
    const onMouseUp = (e: React.MouseEvent) => {
        handleEnd(e.clientX);
        startAutoplay(); // Resume autoplay when mouse button is released
    };

    const onTouchStart = (e: React.TouchEvent) => handleStart(e.touches[0].clientX);
    const onTouchEnd = (e: React.TouchEvent) => {
        handleEnd(e.changedTouches[0].clientX);
        startAutoplay(); // Resume autoplay after touch interaction
    };

    return (
        <div className="perspective-1000">
            {/* 1. EMBEDDED CSS with mobile arrow fix and minimal styling */}
            <style dangerouslySetInnerHTML={{ __html: EMBEDDED_CSS }} />

            {/* 2. SLIDER HTML STRUCTURE */}
            <div
                className={`cascade-slider_container ${className} bg-transparent 
                w-full min-h-[400px] flex items-center justify-center`}
                onMouseEnter={handleMouseEnter}
                onMouseLeave={handleExit}
                onMouseDown={onMouseDown}
                onMouseUp={onMouseUp}
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
            >
                <div className="cascade-slider_slides w-full">
                    {slides.map((slide, index) => (
                        <div
                            key={slide.id}
                            className={`cascade-slider_item ${getSlideClasses(index, activeIndex, total, itemCount)}`}
                            data-slide-number={index}
                        >
                            <div className="relative">
                                {slide.type === 'video' ? (
                                    <video 
                                        src={slide.src} 
                                        autoPlay 
                                        muted 
                                        loop 
                                        playsInline
                                        className="w-full h-auto"
                                    />
                                ) : (
                                    <img src={slide.src} alt={`Slide ${index + 1}`}
                                        className="w-full h-auto"
                                        // Fallback for image loading
                                        onError={(e) => {
                                            e.currentTarget.onerror = null;
                                            e.currentTarget.src = `https://placehold.co/1200x800/1e293b/ffffff?text=Slide%20${index + 1}`;
                                        }}
                                    />
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Navigation Arrows (Fully Tailwind-styled) */}
                {total > 1 && (
                    <>
                        <span
                            className="cascade-slider_arrow cascade-slider_arrow-left rounded-full bg-white/20 backdrop-blur-xl text-white p-3 hover:bg-blue-500/40 hover:scale-110 transition-all duration-300 border border-white/30"
                            onClick={(e) => { e.stopPropagation(); navigate('prev'); }}
                            data-action="prev"
                        >
                            <ArrowLeftCircle size={40} />
                        </span>
                        <span
                            className="cascade-slider_arrow cascade-slider_arrow-right rounded-full bg-white/20 backdrop-blur-xl text-white p-3 hover:bg-blue-500/40 hover:scale-110 transition-all duration-300 border border-white/30"
                            onClick={(e) => { e.stopPropagation(); navigate('next'); }}
                            data-action="next"
                        >
                            <ArrowRightCircle size={40} />
                        </span>
                    </>
                )}
            </div>
        </div>
    );
};

export default ThreeDImageCarousel;
