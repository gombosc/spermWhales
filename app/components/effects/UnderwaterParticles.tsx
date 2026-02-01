'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  type: 'bubble' | 'plankton' | 'debris';
  wobble: number;
  wobbleSpeed: number;
}

interface UnderwaterParticlesProps {
  density?: 'low' | 'medium' | 'high';
  depth?: number; // 0-3000m affects particle behavior
  className?: string;
}

export default function UnderwaterParticles({
  density = 'medium',
  depth = 0,
  className = '',
}: UnderwaterParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);

  const getParticleCount = useCallback(() => {
    const baseCounts = { low: 30, medium: 60, high: 100 };
    // Fewer particles at greater depths
    const depthMultiplier = 1 - (depth / 6000);
    return Math.floor(baseCounts[density] * Math.max(0.3, depthMultiplier));
  }, [density, depth]);

  const createParticle = useCallback((canvas: HTMLCanvasElement): Particle => {
    const depthFactor = depth / 3000;
    const rand = Math.random();

    // At shallow depths: more bubbles. At deep depths: more debris/plankton
    let type: 'bubble' | 'plankton' | 'debris';
    if (depthFactor < 0.3) {
      type = rand < 0.6 ? 'bubble' : rand < 0.8 ? 'plankton' : 'debris';
    } else if (depthFactor < 0.6) {
      type = rand < 0.3 ? 'bubble' : rand < 0.7 ? 'plankton' : 'debris';
    } else {
      type = rand < 0.1 ? 'bubble' : rand < 0.5 ? 'plankton' : 'debris';
    }

    const baseSize = type === 'bubble' ? 3 + Math.random() * 4 : 1 + Math.random() * 2;

    return {
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: baseSize,
      speedX: (Math.random() - 0.5) * 0.5,
      speedY: type === 'bubble' ? -(0.5 + Math.random() * 1.5) : (Math.random() - 0.5) * 0.3,
      opacity: 0.2 + Math.random() * 0.5,
      type,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.02 + Math.random() * 0.03,
    };
  }, [depth]);

  const initParticles = useCallback((canvas: HTMLCanvasElement) => {
    const count = getParticleCount();
    particlesRef.current = Array.from({ length: count }, () => createParticle(canvas));
  }, [getParticleCount, createParticle]);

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
    initParticles(canvas);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const depthFactor = depth / 3000;
      // Adjust colors based on depth
      const baseColor = {
        bubble: `rgba(0, 255, 255, `,
        plankton: `rgba(${100 + Math.floor(155 * (1 - depthFactor))}, 255, ${200 + Math.floor(55 * (1 - depthFactor))}, `,
        debris: `rgba(${80 + Math.floor(40 * (1 - depthFactor))}, ${100 + Math.floor(50 * (1 - depthFactor))}, ${120 + Math.floor(60 * (1 - depthFactor))}, `,
      };

      particlesRef.current.forEach((particle) => {
        // Update position
        particle.wobble += particle.wobbleSpeed;
        const wobbleX = Math.sin(particle.wobble) * (particle.type === 'bubble' ? 1 : 0.3);

        particle.x += particle.speedX + wobbleX;
        particle.y += particle.speedY;

        // Wrap around screen
        const displayWidth = canvas.offsetWidth;
        const displayHeight = canvas.offsetHeight;

        if (particle.y < -10) {
          particle.y = displayHeight + 10;
          particle.x = Math.random() * displayWidth;
        }
        if (particle.y > displayHeight + 10) {
          particle.y = -10;
          particle.x = Math.random() * displayWidth;
        }
        if (particle.x < -10) particle.x = displayWidth + 10;
        if (particle.x > displayWidth + 10) particle.x = -10;

        // Draw particle
        ctx.save();
        ctx.globalAlpha = particle.opacity * (1 - depthFactor * 0.5);

        if (particle.type === 'bubble') {
          // Draw bubble with gradient
          const gradient = ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, particle.size
          );
          gradient.addColorStop(0, baseColor.bubble + '0.1)');
          gradient.addColorStop(0.5, baseColor.bubble + '0.2)');
          gradient.addColorStop(1, baseColor.bubble + '0.4)');

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();

          // Bubble highlight
          ctx.beginPath();
          ctx.arc(
            particle.x - particle.size * 0.3,
            particle.y - particle.size * 0.3,
            particle.size * 0.3,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.fill();
        } else if (particle.type === 'plankton') {
          // Bioluminescent plankton - glowing dots
          const gradient = ctx.createRadialGradient(
            particle.x, particle.y, 0,
            particle.x, particle.y, particle.size * 3
          );
          gradient.addColorStop(0, baseColor.plankton + '0.8)');
          gradient.addColorStop(0.5, baseColor.plankton + '0.3)');
          gradient.addColorStop(1, baseColor.plankton + '0)');

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          ctx.fillStyle = baseColor.plankton + '1)';
          ctx.fill();
        } else {
          // Marine debris - small irregular shapes
          ctx.beginPath();
          ctx.fillStyle = baseColor.debris + '0.6)';
          ctx.fillRect(
            particle.x - particle.size / 2,
            particle.y - particle.size / 2,
            particle.size,
            particle.size * 0.5
          );
        }

        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      resizeCanvas();
      initParticles(canvas);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [depth, initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
