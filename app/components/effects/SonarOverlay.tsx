'use client';

import { useEffect, useRef, useState } from 'react';

interface SonarOverlayProps {
  active?: boolean;
  intensity?: 'low' | 'medium' | 'high';
  showGrid?: boolean;
  className?: string;
}

export default function SonarOverlay({
  active = true,
  intensity = 'medium',
  showGrid = true,
  className = '',
}: SonarOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [pingPoints, setPingPoints] = useState<Array<{ x: number; y: number; age: number }>>([]);

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let sweepAngle = 0;
    let animationId: number;

    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();

    const intensityConfig = {
      low: { speed: 0.01, opacity: 0.3, pingInterval: 5000 },
      medium: { speed: 0.02, opacity: 0.5, pingInterval: 3000 },
      high: { speed: 0.03, opacity: 0.7, pingInterval: 1500 },
    };

    const config = intensityConfig[intensity];

    const animate = () => {
      const displayWidth = canvas.offsetWidth;
      const displayHeight = canvas.offsetHeight;
      const centerX = displayWidth / 2;
      const centerY = displayHeight / 2;
      const maxRadius = Math.max(displayWidth, displayHeight) * 0.7;

      ctx.clearRect(0, 0, displayWidth, displayHeight);

      // Draw grid circles
      if (showGrid) {
        ctx.strokeStyle = `rgba(0, 255, 255, 0.1)`;
        ctx.lineWidth = 1;
        for (let r = maxRadius * 0.25; r <= maxRadius; r += maxRadius * 0.25) {
          ctx.beginPath();
          ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Grid lines
        for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 6) {
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(
            centerX + Math.cos(angle) * maxRadius,
            centerY + Math.sin(angle) * maxRadius
          );
          ctx.stroke();
        }
      }

      // Draw sweep line
      sweepAngle += config.speed;
      if (sweepAngle > Math.PI * 2) sweepAngle = 0;

      // Sweep gradient
      const sweepGradient = ctx.createLinearGradient(
        centerX,
        centerY,
        centerX + Math.cos(sweepAngle) * maxRadius,
        centerY + Math.sin(sweepAngle) * maxRadius
      );
      sweepGradient.addColorStop(0, `rgba(0, 255, 255, 0)`);
      sweepGradient.addColorStop(0.5, `rgba(0, 255, 255, ${config.opacity * 0.3})`);
      sweepGradient.addColorStop(1, `rgba(0, 255, 255, ${config.opacity})`);

      // Draw sweep arc (fading trail)
      const trailLength = 0.5; // radians
      for (let i = 0; i < 20; i++) {
        const trailAngle = sweepAngle - (trailLength * i) / 20;
        const alpha = (1 - i / 20) * config.opacity * 0.3;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, maxRadius, trailAngle, trailAngle + 0.02);
        ctx.closePath();
        ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`;
        ctx.fill();
      }

      // Main sweep line
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(
        centerX + Math.cos(sweepAngle) * maxRadius,
        centerY + Math.sin(sweepAngle) * maxRadius
      );
      ctx.strokeStyle = `rgba(0, 255, 255, ${config.opacity})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw ping points
      setPingPoints((prev) => {
        const updated = prev
          .map((p) => ({ ...p, age: p.age + 1 }))
          .filter((p) => p.age < 100);

        updated.forEach((point) => {
          const alpha = (1 - point.age / 100) * config.opacity;
          const size = 3 + point.age * 0.1;

          ctx.beginPath();
          ctx.arc(point.x, point.y, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 255, 255, ${alpha})`;
          ctx.fill();

          // Glow effect
          const glowGradient = ctx.createRadialGradient(
            point.x,
            point.y,
            0,
            point.x,
            point.y,
            size * 3
          );
          glowGradient.addColorStop(0, `rgba(0, 255, 255, ${alpha * 0.5})`);
          glowGradient.addColorStop(1, `rgba(0, 255, 255, 0)`);
          ctx.beginPath();
          ctx.arc(point.x, point.y, size * 3, 0, Math.PI * 2);
          ctx.fillStyle = glowGradient;
          ctx.fill();
        });

        return updated;
      });

      // Center dot
      ctx.beginPath();
      ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 255, 255, ${config.opacity})`;
      ctx.fill();

      // Center glow
      const centerGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 20);
      centerGlow.addColorStop(0, `rgba(0, 255, 255, ${config.opacity * 0.5})`);
      centerGlow.addColorStop(1, `rgba(0, 255, 255, 0)`);
      ctx.beginPath();
      ctx.arc(centerX, centerY, 20, 0, Math.PI * 2);
      ctx.fillStyle = centerGlow;
      ctx.fill();

      animationId = requestAnimationFrame(animate);
    };

    animate();

    // Add random ping points periodically
    const pingInterval = setInterval(() => {
      const displayWidth = canvas.offsetWidth;
      const displayHeight = canvas.offsetHeight;
      const centerX = displayWidth / 2;
      const centerY = displayHeight / 2;
      const maxRadius = Math.max(displayWidth, displayHeight) * 0.6;

      // Random point within radius
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * maxRadius;

      setPingPoints((prev) => [
        ...prev,
        {
          x: centerX + Math.cos(angle) * distance,
          y: centerY + Math.sin(angle) * distance,
          age: 0,
        },
      ]);
    }, config.pingInterval);

    const handleResize = () => {
      resizeCanvas();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      clearInterval(pingInterval);
      window.removeEventListener('resize', handleResize);
    };
  }, [active, intensity, showGrid]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ opacity: 0.6 }}
    />
  );
}

// Mini sonar display component for HUD elements
export function MiniSonar({ size = 100, className = '' }: { size?: number; className?: string }) {
  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Background */}
      <div className="absolute inset-0 rounded-full bg-black/50 border border-[#00FFFF]/30" />

      {/* Grid */}
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
      >
        {/* Circles */}
        <circle cx="50" cy="50" r="20" fill="none" stroke="#00FFFF" strokeWidth="0.5" opacity="0.3" />
        <circle cx="50" cy="50" r="35" fill="none" stroke="#00FFFF" strokeWidth="0.5" opacity="0.3" />
        <circle cx="50" cy="50" r="48" fill="none" stroke="#00FFFF" strokeWidth="0.5" opacity="0.3" />

        {/* Cross lines */}
        <line x1="50" y1="2" x2="50" y2="98" stroke="#00FFFF" strokeWidth="0.5" opacity="0.3" />
        <line x1="2" y1="50" x2="98" y2="50" stroke="#00FFFF" strokeWidth="0.5" opacity="0.3" />

        {/* Center point */}
        <circle cx="50" cy="50" r="3" fill="#00FFFF" />

        {/* Sweep line */}
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="5"
          stroke="#00FFFF"
          strokeWidth="2"
          className="origin-center sonar-sweep"
        />

        {/* Sample blips */}
        <circle cx="65" cy="35" r="2" fill="#00FFFF" className="biolum-pulse" />
        <circle cx="30" cy="60" r="1.5" fill="#00FFFF" className="biolum-pulse" style={{ animationDelay: '0.5s' }} />
      </svg>

      {/* Glow overlay */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle at center, rgba(0,255,255,0.1) 0%, transparent 70%)',
        }}
      />
    </div>
  );
}
