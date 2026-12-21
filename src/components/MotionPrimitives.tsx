import React, { useEffect, useRef, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { HotspotItem } from '../data/product';

export const EASE_PREMIUM = [0.16, 1, 0.3, 1] as const;

export function useIsMobile(breakpointPx = 768): boolean {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < breakpointPx;
  });

  useEffect(() => {
    const mq = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [breakpointPx]);

  return isMobile;
}

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({ children, className = '', delay = 0, y = 24 }: RevealProps) {
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const effectiveY = isMobile ? Math.min(y, 12) : y;
  const effectiveDuration = isMobile ? 0.48 : 0.68;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: effectiveY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: effectiveDuration, delay: isMobile ? Math.min(delay, 0.12) : delay, ease: EASE_PREMIUM }}
    >
      {children}
    </motion.div>
  );
}

interface TextMaskRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function TextMaskReveal({ children, className = '', delay = 0 }: TextMaskRevealProps) {
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: isMobile ? '28%' : '90%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: isMobile ? 0.5 : 0.78, delay: isMobile ? 0 : delay, ease: EASE_PREMIUM }}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
  duration = 1.1,
  className = '',
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    if (!inView) return;

    const controls = animate(0, value, {
      duration: isMobile ? 0.75 : duration,
      ease: EASE_PREMIUM,
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [inView, value, duration, prefersReduced, isMobile]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

interface ScrollProgressBarProps {
  className?: string;
}

export function ScrollProgressBar({ className = '' }: ScrollProgressBarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className={`h-[2px] bg-orange-600 origin-left ${className}`}
      style={{ scaleX }}
    />
  );
}

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackClassName?: string;
  fallbackLabel?: string;
  offsetPx?: number;
  hoverZoom?: boolean;
  priority?: boolean;
}

export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = 'object-cover object-center',
  fallbackClassName = 'bg-gradient-to-br from-[#0d0f12] via-[#1a1d24] to-[#2c1a12]',
  fallbackLabel = 'KuKirin G2',
  offsetPx = 40,
  hoverZoom = true,
  priority = false,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();
  const [failed, setFailed] = useState(false);

  const disableParallax = Boolean(prefersReduced || isMobile);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    disableParallax ? [0, 0] : [-offsetPx, offsetPx]
  );

  const hasPositionClass = /\b(absolute|fixed|sticky|relative)\b/.test(className);

  return (
    <div
      ref={containerRef}
      className={`${hasPositionClass ? '' : 'relative '}overflow-hidden ${className}`}
    >
      {!failed ? (
        disableParallax ? (
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : undefined}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full ${imgClassName}`}
          />
        ) : (
          <motion.div
            style={{ y }}
            className="absolute -inset-y-16 inset-x-0 will-change-transform"
          >
            <img
              src={src}
              alt={alt}
              loading={priority ? 'eager' : undefined}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`w-full h-full ${imgClassName} ${
                hoverZoom
                  ? 'transition-transform duration-700 ease-out group-hover:scale-[1.035]'
                  : ''
              }`}
            />
          </motion.div>
        )
      ) : (
        <div
          className={`absolute inset-0 flex items-center justify-center ${fallbackClassName}`}
          aria-label={alt}
        >
          <span className="font-display text-2xl font-bold text-white/40 tracking-tight">
            {fallbackLabel}
          </span>
        </div>
      )}
    </div>
  );
}

interface InteractiveHotspotImageProps {
  src: string;
  alt: string;
  hotspots: HotspotItem[];
  className?: string;
  imgClassName?: string;
  hoverCaption?: string;
  theme?: 'dark' | 'light';
}

export function InteractiveHotspotImage({
  src,
  alt,
  hotspots,
  className = '',
  imgClassName = 'object-cover object-center',
  hoverCaption,
  theme = 'dark',
}: InteractiveHotspotImageProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isMobile = useIsMobile();

  const disableParallax = Boolean(prefersReduced || isMobile);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], disableParallax ? [0, 0] : [-28, 28]);

  const activeSpot = hotspots.find((h) => h.id === activeId) || null;
  const hasPositionClass = /\b(absolute|fixed|sticky|relative)\b/.test(className);

  return (
    <div
      ref={containerRef}
      className={`group ${hasPositionClass ? '' : 'relative '}overflow-hidden ${className}`}
      onMouseLeave={() => {
        if (!isMobile) setActiveId(null);
      }}
    >
      {!failed ? (
        disableParallax ? (
          <img
            src={src}
            alt={alt}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full ${imgClassName}`}
          />
        ) : (
          <motion.div
            style={{ y }}
            className="absolute -inset-y-12 inset-x-0 will-change-transform"
          >
            <img
              src={src}
              alt={alt}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`w-full h-full ${imgClassName} transition-transform duration-700 ease-out group-hover:scale-[1.03]`}
            />
          </motion.div>
        )
      ) : (
        <div
          className={`absolute inset-0 flex items-center justify-center ${
            theme === 'dark' ? 'bg-zinc-900 text-zinc-400' : 'bg-zinc-200 text-zinc-600'
          }`}
        >
          <span className="font-display text-lg font-semibold px-4 text-center">{alt}</span>
        </div>
      )}

      {/* Subtle hover caption for desktop */}
      {hoverCaption && !activeSpot && (
        <div className="pointer-events-none hidden md:block absolute bottom-5 left-5 right-5 z-10 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out">
          <div className="inline-block bg-[#0a0b0d]/85 backdrop-blur-sm text-zinc-100 text-xs font-medium px-3.5 py-2 border border-white/10">
            {hoverCaption}
          </div>
        </div>
      )}

      {/* Interactive Hotspot Markers — mobile-comfortable tap target */}
      {hotspots.map((spot) => {
        const isActive = activeId === spot.id;
        return (
          <div
            key={spot.id}
            style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
            onMouseEnter={() => {
              if (!isMobile) setActiveId(spot.id);
            }}
          >
            <button
              type="button"
              aria-label={`Prikaži detalj: ${spot.label}`}
              aria-expanded={isActive}
              onClick={() => setActiveId(isActive ? null : spot.id)}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black ${
                isActive
                  ? 'bg-orange-600 text-white scale-110 shadow-lg shadow-orange-600/35'
                  : 'bg-[#0a0b0d]/78 text-white border border-white/65 hover:bg-orange-600 hover:border-orange-500 backdrop-blur-sm'
              }`}
            >
              {isActive ? (
                <X className="w-4 h-4" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
            </button>
          </div>
        );
      })}

      {/* Hotspot Detail Panel */}
      <AnimatePresence mode="wait">
        {activeSpot && (
          <motion.div
            key={activeSpot.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.22, ease: EASE_PREMIUM }}
            className="absolute bottom-3 left-3 right-3 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm z-30 bg-[#0a0b0d]/94 backdrop-blur-md text-white border border-white/15 p-3.5 sm:p-5 rounded-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="font-display text-sm sm:text-base font-bold text-white">
                  {activeSpot.label}
                </h4>
                <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  {activeSpot.detail}
                </p>
              </div>
              <button
                type="button"
                aria-label="Zatvori opis"
                onClick={() => setActiveId(null)}
                className="text-zinc-400 hover:text-white p-1.5 -m-1 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface ScaleBarProps {
  fraction: number; // 0..1
  className?: string;
  barClassName?: string;
}

export function AnimatedScaleBar({
  fraction,
  className = 'h-1.5 bg-white/15',
  barClassName = 'bg-orange-600',
}: ScaleBarProps) {
  const prefersReduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, fraction));

  return (
    <div className={`w-full overflow-hidden ${className}`}>
      <motion.div
        className={`h-full w-full origin-left ${barClassName}`}
        initial={{ scaleX: prefersReduced ? clamped : 0 }}
        whileInView={{ scaleX: clamped }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.85, ease: EASE_PREMIUM }}
      />
    </div>
  );
}
