import { usePrefersReducedMotion } from '@halftone/util';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAudioAnalyzer } from '../../hooks/useAudioAnalyzer';
import { usePlayerStore } from '../../stores/playerStore';

interface Orb {
  baseX: number;
  baseY: number;
  drift: number;
  driftPhase: number;
  size: number;
  hue: string;
  baseSpeed: number;
  opacity: number;
}

interface Particle {
  x: number;
  y: number;
  size: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay: number;
}

const DEFAULT_PALETTE = ['var(--accent-purple)', 'var(--accent-cyan)', 'var(--accent-indigo)'];

function createOrbs(width: number, height: number, accent: string): Orb[] {
  const colors = [accent, ...DEFAULT_PALETTE];
  return Array.from({ length: 4 }).map((_, i) => ({
    baseX: width * (0.15 + (i % 2) * 0.55) + (Math.random() - 0.5) * width * 0.15,
    baseY: height * (0.18 + Math.floor(i / 2) * 0.55) + (Math.random() - 0.5) * height * 0.15,
    drift: 80 + Math.random() * 80,
    driftPhase: Math.random() * Math.PI * 2,
    size: 360 + Math.random() * 220,
    hue: colors[i % colors.length],
    baseSpeed: 0.0004 + Math.random() * 0.0006,
    opacity: 0.22 + Math.random() * 0.12,
  }));
}

function createParticles(count: number): Particle[] {
  return Array.from({ length: count }).map(() => ({
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: 1 + Math.random() * 2.5,
    driftX: (Math.random() - 0.5) * 60,
    driftY: -40 - Math.random() * 80,
    duration: 14 + Math.random() * 18,
    delay: -Math.random() * 20,
  }));
}

export function AnimatedBackground() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const orbsRef = useRef<HTMLDivElement[]>([]);
  const particleLayerRef = useRef<HTMLDivElement | null>(null);
  const station = usePlayerStore((s) => s.currentStation);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const { analyser, frequencyData } = useAudioAnalyzer();
  const accent = station?.color ?? 'var(--accent-purple)';
  const prefersReduced = usePrefersReducedMotion();

  const particles = useMemo(() => createParticles(28), []);
  const [scrollY, setScrollY] = useState<number>(0);

  // Track scroll position for parallax. Listens on the main scrollable area.
  useEffect(() => {
    const mainEl = containerRef.current?.closest('main');
    const target: HTMLElement | Window = mainEl ?? window;
    let raf = 0;
    const onScroll = (): void => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = target === window ? window.scrollY : (target as HTMLElement).scrollTop;
        setScrollY(y);
      });
    };
    target.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      target.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (prefersReduced) return;
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const orbs = createOrbs(rect.width || 800, rect.height || 600, accent);

    // Clear previous orbs (but keep the particle layer)
    const particleLayer = particleLayerRef.current;
    container.innerHTML = '';
    if (particleLayer) container.appendChild(particleLayer);

    orbsRef.current = orbs.map((orb) => {
      const el = document.createElement('div');
      el.className = 'absolute rounded-full will-change-transform';
      el.style.width = `${orb.size}px`;
      el.style.height = `${orb.size}px`;
      el.style.background = orb.hue;
      el.style.opacity = String(orb.opacity);
      el.style.left = '0';
      el.style.top = '0';
      el.style.filter = 'blur(120px)';
      el.style.mixBlendMode = 'screen';
      // Smooth color transitions when station changes.
      el.style.transition = 'background 1s var(--ease)';
      container.appendChild(el);
      return el;
    });

    let raf = 0;
    let bass = 0;
    let mid = 0;
    let high = 0;
    let driftAccumulator = 0;
    let lastT = performance.now();

    const animate = (): void => {
      const t = performance.now();
      const dt = (t - lastT) / 1000;
      lastT = t;
      let targetBass: number;
      let targetMid: number;
      let targetHigh: number;
      if (analyser && isPlaying) {
        analyser.getByteFrequencyData(frequencyData);
        const len = frequencyData.length;
        const lowBins = Math.min(12, len);
        const midBinsStart = Math.floor(len * 0.18);
        const midBinsEnd = Math.floor(len * 0.5);
        const highBinsStart = Math.floor(len * 0.6);
        let sumLow = 0;
        for (let i = 0; i < lowBins; i++) sumLow += frequencyData[i];
        targetBass = sumLow / (lowBins * 255);
        let sumMid = 0;
        for (let i = midBinsStart; i < midBinsEnd; i++) sumMid += frequencyData[i];
        targetMid = sumMid / ((midBinsEnd - midBinsStart) * 255);
        let sumHigh = 0;
        for (let i = highBinsStart; i < len; i++) sumHigh += frequencyData[i];
        targetHigh = sumHigh / ((len - highBinsStart) * 255);
      } else {
        targetBass = 0.15 + Math.abs(Math.sin(t * 0.0008)) * 0.1;
        targetMid = 0.2 + Math.abs(Math.sin(t * 0.0012)) * 0.1;
        targetHigh = 0.18 + Math.abs(Math.sin(t * 0.0017)) * 0.1;
      }
      bass += (targetBass - bass) * 0.06;
      mid += (targetMid - mid) * 0.06;
      high += (targetHigh - high) * 0.08;

      // Mid energy modulates drift speed.
      const driftSpeedMultiplier = 1 + mid * 1.4;
      driftAccumulator += dt * driftSpeedMultiplier;

      orbs.forEach((orb, i) => {
        const el = orbsRef.current[i];
        if (!el) return;
        const phase = orb.driftPhase + driftAccumulator * orb.baseSpeed * 1000;
        const dx = Math.cos(phase) * orb.drift;
        const dy = Math.sin(phase * 0.8) * orb.drift;
        // Subtle audio-reactive scaling 1.0 → 1.15
        const scale = 1 + bass * 0.15;
        // Parallax: orbs translate slightly with scroll.
        const parallaxY = scrollY * 0.08 * (i % 2 === 0 ? -1 : 1);
        el.style.transform = `translate3d(${orb.baseX + dx - orb.size / 2}px, ${
          orb.baseY + dy - orb.size / 2 + parallaxY
        }px, 0) scale(${scale.toFixed(3)})`;
      });

      // Particle opacity reacts to high frequencies.
      if (particleLayer) {
        const particleOpacity = 0.45 + high * 0.55;
        particleLayer.style.opacity = particleOpacity.toFixed(2);
      }

      raf = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(raf);
    };
  }, [analyser, frequencyData, isPlaying, accent, scrollY, prefersReduced]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none overflow-hidden opacity-90"
      aria-hidden="true"
      style={{ zIndex: 0 }}
    >
      <div
        ref={particleLayerRef}
        className="absolute inset-0 pointer-events-none"
        style={{ transition: 'opacity 0.3s ease' }}
      >
        {particles.map((p, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-white"
            style={
              {
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: 0.35,
                animation: `particle-drift ${p.duration}s linear ${p.delay}s infinite`,
                ['--px' as string]: `${p.driftX}px`,
                ['--py' as string]: `${p.driftY}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
