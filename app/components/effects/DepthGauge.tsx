'use client';

import { useEffect, useState } from 'react';

interface DepthGaugeProps {
  depth: number; // Current depth in meters
  maxDepth?: number; // Maximum depth
  size?: 'small' | 'medium' | 'large';
  showPressure?: boolean;
  showZones?: boolean;
  className?: string;
}

const depthZones = [
  { name: 'Surface', maxDepth: 50, color: '#00BFFF' },
  { name: 'Epipelagic', maxDepth: 200, color: '#0080FF' },
  { name: 'Mesopelagic', maxDepth: 1000, color: '#0040AA' },
  { name: 'Bathypelagic', maxDepth: 4000, color: '#002266' },
  { name: 'Abyssopelagic', maxDepth: 6000, color: '#000033' },
];

export default function DepthGauge({
  depth,
  maxDepth = 3000,
  size = 'medium',
  showPressure = true,
  showZones = true,
  className = '',
}: DepthGaugeProps) {
  const [displayDepth, setDisplayDepth] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Animate depth changes
  useEffect(() => {
    setIsAnimating(true);
    const startDepth = displayDepth;
    const diff = depth - startDepth;
    const duration = Math.min(Math.abs(diff) * 2, 1000);
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      const currentDepth = startDepth + diff * easeProgress;

      setDisplayDepth(currentDepth);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };

    requestAnimationFrame(animate);
  }, [depth]);

  const sizeConfig = {
    small: { width: 60, height: 200, fontSize: 'text-xs' },
    medium: { width: 80, height: 280, fontSize: 'text-sm' },
    large: { width: 100, height: 360, fontSize: 'text-base' },
  };

  const config = sizeConfig[size];
  const progress = Math.min(displayDepth / maxDepth, 1);

  // Calculate pressure (approximately 1 ATM per 10m + 1 ATM at surface)
  const pressure = 1 + displayDepth / 10;

  // Determine current zone
  const currentZone = depthZones.find((zone) => displayDepth <= zone.maxDepth) || depthZones[depthZones.length - 1];

  return (
    <div
      className={`relative ${className}`}
      style={{ width: config.width, height: config.height }}
    >
      {/* Main gauge container */}
      <div className="absolute inset-0 terminal-panel-enhanced rounded-lg overflow-hidden">
        {/* Background gradient based on depth */}
        <div
          className="absolute inset-0 transition-all duration-500"
          style={{
            background: `linear-gradient(to bottom,
              ${depthZones[0].color}22 0%,
              ${currentZone.color}44 ${progress * 100}%,
              ${currentZone.color}88 100%
            )`,
          }}
        />

        {/* Depth zone markers */}
        {showZones && (
          <div className="absolute left-0 right-0 top-0 bottom-0">
            {depthZones.map((zone, index) => {
              const zonePosition = (zone.maxDepth / maxDepth) * 100;
              if (zonePosition > 100) return null;
              return (
                <div
                  key={zone.name}
                  className="absolute left-0 right-0 flex items-center"
                  style={{ top: `${zonePosition}%` }}
                >
                  <div className="flex-1 h-px bg-[#00FFFF]/30" />
                  <span className="text-[8px] text-[#00FFFF]/50 px-1">{zone.maxDepth}m</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Depth indicator fill */}
        <div
          className="absolute left-2 right-2 bottom-2 rounded transition-all duration-300"
          style={{
            top: `${(1 - progress) * 100}%`,
            background: 'linear-gradient(to bottom, rgba(0, 255, 255, 0.4), rgba(0, 100, 200, 0.6))',
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)',
          }}
        />

        {/* Current depth marker */}
        <div
          className="absolute left-0 right-0 h-1 transition-all duration-300"
          style={{ top: `${progress * 100}%` }}
        >
          <div className="relative w-full h-full">
            {/* Marker line */}
            <div className="absolute inset-0 bg-[#00FFFF] glow" />
            {/* Pulse effect */}
            <div
              className={`absolute inset-0 bg-[#00FFFF] ${isAnimating ? 'biolum-glow' : ''}`}
            />
            {/* Triangle indicator */}
            <div
              className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0"
              style={{
                borderTop: '6px solid transparent',
                borderBottom: '6px solid transparent',
                borderRight: '8px solid #00FFFF',
              }}
            />
          </div>
        </div>

        {/* Scale markings */}
        <div className="absolute right-1 top-0 bottom-0 flex flex-col justify-between py-2">
          {[0, 0.25, 0.5, 0.75, 1].map((mark) => (
            <div key={mark} className="flex items-center gap-1">
              <div className="w-2 h-px bg-[#00FFFF]/50" />
              <span className="text-[8px] text-[#00FFFF]/50">
                {Math.floor(mark * maxDepth)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Depth readout */}
      <div className="absolute -top-8 left-0 right-0 text-center">
        <div className={`${config.fontSize} text-[#00FFFF] font-bold text-glow`}>
          {Math.floor(displayDepth)}m
        </div>
      </div>

      {/* Pressure indicator */}
      {showPressure && (
        <div className="absolute -bottom-12 left-0 right-0 text-center">
          <div className="text-[10px] text-gray-300">PRESSURE</div>
          <div className={`${config.fontSize} text-[#00FFFF] font-mono`}>
            {pressure.toFixed(1)} ATM
          </div>
        </div>
      )}

      {/* Zone indicator */}
      <div
        className="absolute left-full ml-2 px-2 py-1 terminal-panel rounded text-[10px] whitespace-nowrap transition-all duration-500"
        style={{ top: `${Math.min(progress * 100, 85)}%` }}
      >
        <div className="text-gray-300">ZONE</div>
        <div className="text-[#00FFFF] font-bold">{currentZone.name}</div>
      </div>
    </div>
  );
}

// Compact horizontal depth gauge
export function HorizontalDepthGauge({
  depth,
  maxDepth = 3000,
  className = '',
}: {
  depth: number;
  maxDepth?: number;
  className?: string;
}) {
  const progress = Math.min(depth / maxDepth, 1);

  return (
    <div className={`w-full ${className}`}>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-gray-300">Depth</span>
        <span className="text-sm text-[#00FFFF] font-bold">{Math.floor(depth)}m</span>
      </div>
      <div className="relative h-3 bg-gray-900 rounded-full overflow-hidden border border-[#00FFFF]/30">
        {/* Zone gradient background */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(to right, #00BFFF, #0040AA, #000033)',
          }}
        />
        {/* Progress fill */}
        <div
          className="absolute top-0 left-0 bottom-0 transition-all duration-300 progress-bar-glow"
          style={{
            width: `${progress * 100}%`,
            background: 'linear-gradient(to right, #00FFFF, #00CCCC)',
            boxShadow: '0 0 10px rgba(0, 255, 255, 0.5)',
          }}
        />
        {/* Depth markers */}
        {[1000, 2000].map((mark) => (
          <div
            key={mark}
            className="absolute top-0 bottom-0 w-px bg-[#00FFFF]/30"
            style={{ left: `${(mark / maxDepth) * 100}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-gray-500">0m</span>
        <span className="text-[10px] text-gray-500">1km</span>
        <span className="text-[10px] text-gray-500">2km</span>
        <span className="text-[10px] text-gray-500">3km</span>
      </div>
    </div>
  );
}

// Circular pressure gauge
export function PressureGauge({
  depth,
  size = 120,
  className = '',
}: {
  depth: number;
  size?: number;
  className?: string;
}) {
  const pressure = 1 + depth / 10;
  const maxPressure = 301; // At 3000m
  const progress = Math.min(pressure / maxPressure, 1);
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference * (1 - progress * 0.75); // 270 degrees max

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-135">
        {/* Background arc */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="rgba(0, 255, 255, 0.1)"
          strokeWidth="8"
          strokeDasharray={`${circumference * 0.75} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Progress arc */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#00FFFF"
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-500"
          style={{
            filter: 'drop-shadow(0 0 6px rgba(0, 255, 255, 0.5))',
          }}
        />
      </svg>
      {/* Center display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-lg font-bold text-[#00FFFF]">{pressure.toFixed(0)}</div>
        <div className="text-[10px] text-gray-300">ATM</div>
      </div>
      {/* Warning indicators */}
      {pressure > 100 && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
          <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
        </div>
      )}
      {pressure > 200 && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
        </div>
      )}
    </div>
  );
}
