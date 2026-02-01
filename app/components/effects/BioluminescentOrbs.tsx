'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Orb {
  x: number;
  y: number;
  size: number;
  baseSize: number;
  hue: number;
  phase: number;
  pulseSpeed: number;
  driftX: number;
  driftY: number;
  alpha: number;
}

interface BioluminescentOrbsProps {
  count?: number;
  colors?: 'cyan' | 'mixed' | 'deep';
  intensity?: 'subtle' | 'medium' | 'bright';
  className?: string;
}

export default function BioluminescentOrbs({
  count = 15,
  colors = 'cyan',
  intensity = 'medium',
  className = '',
}: BioluminescentOrbsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orbsRef = useRef<Orb[]>([]);
  const animationRef = useRef<number>(0);

  const getColorConfig = useCallback(() => {
    switch (colors) {
      case 'cyan':
        return { minHue: 175, maxHue: 195 }; // Cyan only
      case 'mixed':
        return { minHue: 150, maxHue: 220 }; // Cyan to blue to purple
      case 'deep':
        return { minHue: 220, maxHue: 280 }; // Blue to purple
      default:
        return { minHue: 175, maxHue: 195 };
    }
  }, [colors]);

  const getIntensityConfig = useCallback(() => {
    switch (intensity) {
      case 'subtle':
        return { baseAlpha: 0.3, glowSize: 2, pulseRange: 0.3 };
      case 'medium':
        return { baseAlpha: 0.5, glowSize: 3, pulseRange: 0.5 };
      case 'bright':
        return { baseAlpha: 0.7, glowSize: 4, pulseRange: 0.7 };
      default:
        return { baseAlpha: 0.5, glowSize: 3, pulseRange: 0.5 };
    }
  }, [intensity]);

  const createOrb = useCallback((canvas: HTMLCanvasElement): Orb => {
    const colorConfig = getColorConfig();

    return {
      x: Math.random() * canvas.offsetWidth,
      y: Math.random() * canvas.offsetHeight,
      baseSize: 2 + Math.random() * 4,
      size: 2 + Math.random() * 4,
      hue: colorConfig.minHue + Math.random() * (colorConfig.maxHue - colorConfig.minHue),
      phase: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
      driftX: (Math.random() - 0.5) * 0.3,
      driftY: (Math.random() - 0.5) * 0.3,
      alpha: 0.3 + Math.random() * 0.4,
    };
  }, [getColorConfig]);

  const initOrbs = useCallback((canvas: HTMLCanvasElement) => {
    orbsRef.current = Array.from({ length: count }, () => createOrb(canvas));
  }, [count, createOrb]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    initOrbs(canvas);

    const intensityConfig = getIntensityConfig();

    const animate = () => {
      const displayWidth = canvas.offsetWidth;
      const displayHeight = canvas.offsetHeight;

      ctx.clearRect(0, 0, displayWidth, displayHeight);

      orbsRef.current.forEach((orb) => {
        // Update phase for pulsing
        orb.phase += orb.pulseSpeed;

        // Calculate pulse factor
        const pulseFactor = 1 + Math.sin(orb.phase) * intensityConfig.pulseRange;
        orb.size = orb.baseSize * pulseFactor;

        // Slow drift movement
        orb.x += orb.driftX;
        orb.y += orb.driftY;

        // Wrap around edges with buffer
        if (orb.x < -20) orb.x = displayWidth + 20;
        if (orb.x > displayWidth + 20) orb.x = -20;
        if (orb.y < -20) orb.y = displayHeight + 20;
        if (orb.y > displayHeight + 20) orb.y = -20;

        // Calculate current alpha based on pulse
        const currentAlpha = orb.alpha * (0.5 + Math.sin(orb.phase) * 0.5);

        // Draw outer glow
        const glowRadius = orb.size * intensityConfig.glowSize;
        const gradient = ctx.createRadialGradient(
          orb.x,
          orb.y,
          0,
          orb.x,
          orb.y,
          glowRadius
        );
        gradient.addColorStop(0, `hsla(${orb.hue}, 100%, 60%, ${currentAlpha})`);
        gradient.addColorStop(0.3, `hsla(${orb.hue}, 100%, 50%, ${currentAlpha * 0.6})`);
        gradient.addColorStop(0.6, `hsla(${orb.hue}, 100%, 40%, ${currentAlpha * 0.2})`);
        gradient.addColorStop(1, `hsla(${orb.hue}, 100%, 30%, 0)`);

        ctx.beginPath();
        ctx.arc(orb.x, orb.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Draw core
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.size * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${orb.hue}, 100%, 90%, ${currentAlpha})`;
        ctx.fill();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      resizeCanvas();
      initOrbs(canvas);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [initOrbs, getIntensityConfig]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ mixBlendMode: 'screen' }}
    />
  );
}

// Static bioluminescent dot for UI elements
export function BiolumDot({
  size = 8,
  color = '#00FFFF',
  pulse = true,
  className = '',
}: {
  size?: number;
  color?: string;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Glow */}
      <div
        className={`absolute inset-0 rounded-full ${pulse ? 'biolum-pulse' : ''}`}
        style={{
          background: color,
          filter: `blur(${size / 3}px)`,
          transform: 'scale(2)',
        }}
      />
      {/* Core */}
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: color }}
      />
      {/* Highlight */}
      <div
        className="absolute rounded-full bg-white/60"
        style={{
          width: size * 0.3,
          height: size * 0.3,
          top: size * 0.15,
          left: size * 0.15,
        }}
      />
    </div>
  );
}

// Glowing line effect
export function GlowLine({
  orientation = 'horizontal',
  color = '#00FFFF',
  animated = false,
  className = '',
}: {
  orientation?: 'horizontal' | 'vertical';
  color?: string;
  animated?: boolean;
  className?: string;
}) {
  const isHorizontal = orientation === 'horizontal';

  return (
    <div
      className={`relative ${isHorizontal ? 'w-full h-px' : 'w-px h-full'} ${className}`}
    >
      {/* Glow layer */}
      <div
        className={`absolute ${isHorizontal ? 'inset-x-0 -top-1 h-3' : 'inset-y-0 -left-1 w-3'}`}
        style={{
          background: `linear-gradient(${isHorizontal ? 'to bottom' : 'to right'},
            transparent,
            ${color}33,
            transparent
          )`,
        }}
      />
      {/* Core line */}
      <div
        className={`absolute ${isHorizontal ? 'inset-x-0 top-0 h-px' : 'inset-y-0 left-0 w-px'} ${animated ? 'echo-wave overflow-hidden' : ''}`}
        style={{ background: color }}
      />
    </div>
  );
}

// Pulsing ring effect
export function PulseRing({
  size = 100,
  color = '#00FFFF',
  duration = 2,
  className = '',
}: {
  size?: number;
  color?: string;
  duration?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Multiple expanding rings */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute inset-0 rounded-full border"
          style={{
            borderColor: color,
            animation: `sonar-ping ${duration}s ease-out infinite`,
            animationDelay: `${(i * duration) / 3}s`,
          }}
        />
      ))}
      {/* Center dot */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
        style={{
          background: color,
          boxShadow: `0 0 10px ${color}`,
        }}
      />
    </div>
  );
}
