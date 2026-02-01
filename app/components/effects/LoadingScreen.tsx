'use client';

import { useEffect, useState } from 'react';

interface LoadingScreenProps {
  onComplete?: () => void;
  minDuration?: number;
}

export default function LoadingScreen({
  onComplete,
  minDuration = 2500,
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing...');
  const [isComplete, setIsComplete] = useState(false);

  const loadingMessages = [
    'Initializing sonar systems...',
    'Calibrating depth sensors...',
    'Loading whale biometrics...',
    'Establishing deep-sea connection...',
    'Preparing dive simulation...',
    'Systems ready.',
  ];

  useEffect(() => {
    const startTime = Date.now();
    let messageIndex = 0;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const elapsed = Date.now() - startTime;
        const targetProgress = Math.min((elapsed / minDuration) * 100, 100);

        // Update loading message based on progress
        const newMessageIndex = Math.min(
          Math.floor((targetProgress / 100) * loadingMessages.length),
          loadingMessages.length - 1
        );

        if (newMessageIndex !== messageIndex) {
          messageIndex = newMessageIndex;
          setLoadingText(loadingMessages[messageIndex]);
        }

        if (targetProgress >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            setIsComplete(true);
            onComplete?.();
          }, 500);
        }

        return targetProgress;
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [minDuration, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-[#0A0F1E] flex flex-col items-center justify-center transition-opacity duration-1000 ${
        isComplete ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Animated whale silhouette */}
      <div className="relative w-64 h-32 mb-12">
        <svg
          viewBox="0 0 200 80"
          className="w-full h-full"
          style={{ filter: 'drop-shadow(0 0 10px rgba(0, 255, 255, 0.5))' }}
        >
          {/* Whale body silhouette */}
          <path
            d="M20,40
               Q30,25 60,25
               L120,25
               Q160,25 175,40
               Q180,45 185,42
               L195,35
               L190,45
               Q185,50 175,48
               Q160,55 120,55
               L60,55
               Q30,55 20,40
               Z"
            fill="none"
            stroke="#00FFFF"
            strokeWidth="2"
            className="animate-pulse"
            style={{ animationDuration: '2s' }}
          />
          {/* Eye */}
          <circle cx="45" cy="40" r="3" fill="#00FFFF" className="biolum-pulse" />
          {/* Echolocation waves */}
          <g className="animate-pulse" style={{ animationDuration: '1s' }}>
            <path
              d="M25,35 Q15,40 25,45"
              fill="none"
              stroke="#00FFFF"
              strokeWidth="1"
              opacity="0.5"
            />
            <path
              d="M20,30 Q5,40 20,50"
              fill="none"
              stroke="#00FFFF"
              strokeWidth="1"
              opacity="0.3"
            />
            <path
              d="M15,25 Q-5,40 15,55"
              fill="none"
              stroke="#00FFFF"
              strokeWidth="1"
              opacity="0.2"
            />
          </g>
          {/* Motion lines */}
          <g className="echo-wave" style={{ animationDuration: '3s' }}>
            <line x1="140" y1="35" x2="160" y2="35" stroke="#00FFFF" strokeWidth="1" opacity="0.3" />
            <line x1="145" y1="40" x2="170" y2="40" stroke="#00FFFF" strokeWidth="1" opacity="0.2" />
            <line x1="140" y1="45" x2="160" y2="45" stroke="#00FFFF" strokeWidth="1" opacity="0.3" />
          </g>
        </svg>

        {/* Bubbles */}
        <div className="absolute top-0 right-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full border border-[#00FFFF]/50"
              style={{
                right: i * 8,
                animation: `float-up 2s ease-in-out infinite`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Title */}
      <h1 className="text-2xl md:text-4xl font-bold text-[#00FFFF] text-glow-pulse mb-2">
        LEVIATHAN TERMINAL
      </h1>
      <p className="text-gray-300 text-sm mb-8">Sperm Whale Research Interface</p>

      {/* Progress bar container */}
      <div className="w-64 md:w-80 mb-4">
        {/* Progress bar track */}
        <div className="relative h-2 bg-gray-800 rounded-full overflow-hidden border border-[#00FFFF]/30">
          {/* Progress fill */}
          <div
            className="absolute top-0 left-0 h-full transition-all duration-200 progress-bar-glow"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #00FFFF, #00CCCC)',
              boxShadow: '0 0 10px #00FFFF',
            }}
          />
        </div>

        {/* Progress percentage */}
        <div className="flex justify-between mt-2">
          <span className="text-xs text-gray-500 font-mono">{loadingText}</span>
          <span className="text-xs text-[#00FFFF] font-mono">{Math.floor(progress)}%</span>
        </div>
      </div>

      {/* Loading indicators */}
      <div className="flex gap-3 mt-4">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-1 h-8 bg-[#00FFFF] rounded-full"
            style={{
              animation: 'loading-wave 1s ease-in-out infinite',
              animationDelay: `${i * 0.1}s`,
            }}
          />
        ))}
      </div>

      {/* Decorative elements */}
      <div className="absolute top-8 left-8 text-[#00FFFF]/30 text-xs font-mono">
        <div>SYS.INIT</div>
        <div>v1.0.0</div>
      </div>

      <div className="absolute top-8 right-8 text-[#00FFFF]/30 text-xs font-mono text-right">
        <div>DEPTH: SURFACE</div>
        <div>PRESSURE: 1 ATM</div>
      </div>

      <div className="absolute bottom-8 left-8 text-[#00FFFF]/30 text-xs font-mono">
        <div>Physeter macrocephalus</div>
        <div>Research Terminal</div>
      </div>

      <div className="absolute bottom-8 right-8 text-[#00FFFF]/30 text-xs font-mono text-right">
        <div>SONAR: ACTIVE</div>
        <div>STATUS: ONLINE</div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 border-[#00FFFF]/30" />
      <div className="absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 border-[#00FFFF]/30" />
      <div className="absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 border-[#00FFFF]/30" />
      <div className="absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 border-[#00FFFF]/30" />

      {/* Scanlines overlay */}
      <div className="absolute inset-0 crt-scanlines pointer-events-none" />

      <style jsx>{`
        @keyframes float-up {
          0%, 100% {
            transform: translateY(0);
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          100% {
            transform: translateY(-20px);
            opacity: 0;
          }
        }

        @keyframes loading-wave {
          0%, 100% {
            transform: scaleY(0.5);
            opacity: 0.5;
          }
          50% {
            transform: scaleY(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

// Compact loading spinner
export function LoadingSpinner({
  size = 40,
  className = '',
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 50 50" className="w-full h-full animate-spin">
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="rgba(0, 255, 255, 0.2)"
          strokeWidth="4"
        />
        <circle
          cx="25"
          cy="25"
          r="20"
          fill="none"
          stroke="#00FFFF"
          strokeWidth="4"
          strokeDasharray="80 40"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 3px #00FFFF)' }}
        />
      </svg>
    </div>
  );
}

// Data loading skeleton
export function DataSkeleton({
  lines = 3,
  className = '',
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 rounded skeleton"
          style={{ width: `${100 - i * 15}%` }}
        />
      ))}
    </div>
  );
}
