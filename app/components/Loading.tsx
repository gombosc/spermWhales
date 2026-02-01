'use client';

interface LoadingProps {
  message?: string;
  progress?: number;
}

export function LoadingSpinner({ message = 'Loading...' }: LoadingProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 p-8">
      <div className="relative w-16 h-16">
        {/* Outer ring */}
        <div className="absolute inset-0 border-4 border-[#00FFFF]/20 rounded-full" />
        {/* Spinning ring */}
        <div className="absolute inset-0 border-4 border-transparent border-t-[#00FFFF] rounded-full animate-spin" />
        {/* Inner pulse */}
        <div className="absolute inset-3 bg-[#00FFFF]/10 rounded-full animate-pulse" />
      </div>
      <p className="text-[#00FFFF] text-sm font-mono">{message}</p>
    </div>
  );
}

export function WhaleViewerLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A0F1E]">
      <div className="terminal-panel p-8 rounded-lg text-center max-w-md">
        <div className="relative w-24 h-24 mx-auto mb-6">
          {/* Sonar pulse animation */}
          <div className="absolute inset-0 border-2 border-[#00FFFF] rounded-full animate-ping opacity-20" />
          <div
            className="absolute inset-2 border-2 border-[#00FFFF] rounded-full animate-ping opacity-30"
            style={{ animationDelay: '0.3s' }}
          />
          <div
            className="absolute inset-4 border-2 border-[#00FFFF] rounded-full animate-ping opacity-40"
            style={{ animationDelay: '0.6s' }}
          />
          {/* Center whale icon */}
          <div className="absolute inset-0 flex items-center justify-center">
            <svg
              className="w-12 h-12 text-[#00FFFF]"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 3c-4.97 0-9 3.358-9 7.5 0 2.232 1.224 4.229 3.141 5.574C5.714 17.694 4.857 19.143 4 20c1.714-.286 3.571-1.286 4.571-2.286.714.143 1.429.286 2.429.286 4.97 0 9-3.358 9-7.5S16.97 3 12 3z" />
              <circle cx="8" cy="10" r="1.5" fill="#0A0F1E" />
              <path d="M18 8c1 0 2 .5 3 1.5-.5 1-1.5 1.5-3 1.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </div>
        </div>

        <h3 className="text-[#00FFFF] text-xl font-bold mb-2 text-glow">
          Initializing Viewer
        </h3>
        <p className="text-gray-300 text-sm mb-4">
          Loading 3D visualization system...
        </p>

        {/* Progress steps */}
        <div className="space-y-2 text-left">
          {[
            'Initializing WebGL context',
            'Loading whale geometry',
            'Configuring lighting',
            'Setting up controls',
          ].map((step, index) => (
            <div key={step} className="flex items-center gap-2 text-xs">
              <div
                className="w-2 h-2 rounded-full bg-[#00FFFF] animate-pulse"
                style={{ animationDelay: `${index * 0.2}s` }}
              />
              <span className="text-gray-500">{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DiveSimulationLoading() {
  return (
    <div className="min-h-[400px] flex items-center justify-center bg-gradient-to-b from-[#0A0F1E] to-black">
      <div className="text-center">
        <div className="relative w-20 h-32 mx-auto mb-4">
          {/* Bubbles animation */}
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-[#00FFFF]/30 rounded-full animate-bubble"
              style={{
                left: `${20 + i * 15}%`,
                animationDelay: `${i * 0.3}s`,
                animationDuration: `${1.5 + i * 0.2}s`,
              }}
            />
          ))}
          {/* Depth indicator */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#00FFFF]/20 rounded">
            <div className="h-full bg-[#00FFFF] rounded animate-pulse w-1/3" />
          </div>
        </div>
        <p className="text-[#00FFFF] text-sm font-mono">Preparing dive...</p>
      </div>
    </div>
  );
}

export function SectionLoading() {
  return (
    <div className="min-h-[300px] flex items-center justify-center">
      <LoadingSpinner message="Loading section..." />
    </div>
  );
}

export default LoadingSpinner;
