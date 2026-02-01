'use client';

import { useState, useEffect, createContext, useContext, useCallback, ReactNode } from 'react';

interface Hint {
  id: string;
  target: string; // CSS selector or element ID
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  action?: string;
}

const defaultHints: Hint[] = [
  {
    id: 'welcome',
    target: '#intro',
    title: 'Welcome to The Deep Observer',
    description: 'Explore the fascinating world of sperm whales through interactive visualizations and simulations.',
    position: 'bottom',
    action: 'Scroll down to begin your dive',
  },
  {
    id: 'viewer-controls',
    target: '#viewer',
    title: '3D Whale Viewer',
    description: 'Click and drag to rotate the whale model. Use the scroll wheel to zoom in and out.',
    position: 'left',
    action: 'Click on the whale to see details',
  },
  {
    id: 'layer-toggle',
    target: '.layer-controls',
    title: 'Layer Controls',
    description: 'Toggle different anatomical layers to explore the whale\'s internal structures.',
    position: 'left',
    action: 'Try enabling the skeleton view',
  },
  {
    id: 'dive-simulation',
    target: '#dive',
    title: 'Dive Simulation',
    description: 'Scroll through this section to simulate a deep-sea dive with the whale.',
    position: 'top',
    action: 'Keep scrolling to descend deeper',
  },
  {
    id: 'keyboard-nav',
    target: 'header',
    title: 'Keyboard Navigation',
    description: 'Use arrow keys to navigate between sections. Press "?" for all shortcuts.',
    position: 'bottom',
  },
];

interface OnboardingContextType {
  isOnboarding: boolean;
  currentHint: number;
  hasSeenOnboarding: boolean;
  startOnboarding: () => void;
  nextHint: () => void;
  prevHint: () => void;
  skipOnboarding: () => void;
  resetOnboarding: () => void;
}

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [isOnboarding, setIsOnboarding] = useState(false);
  const [currentHint, setCurrentHint] = useState(0);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(true);

  useEffect(() => {
    // Check if user has seen onboarding before
    const seen = localStorage.getItem('leviathan-onboarding-complete');
    if (!seen) {
      setHasSeenOnboarding(false);
      // Auto-start onboarding for first-time users after a short delay
      setTimeout(() => setIsOnboarding(true), 3500); // After loading screen
    }
  }, []);

  const startOnboarding = useCallback(() => {
    setCurrentHint(0);
    setIsOnboarding(true);
  }, []);

  const nextHint = useCallback(() => {
    if (currentHint < defaultHints.length - 1) {
      setCurrentHint((prev) => prev + 1);
    } else {
      skipOnboarding();
    }
  }, [currentHint]);

  const prevHint = useCallback(() => {
    if (currentHint > 0) {
      setCurrentHint((prev) => prev - 1);
    }
  }, [currentHint]);

  const skipOnboarding = useCallback(() => {
    setIsOnboarding(false);
    setHasSeenOnboarding(true);
    localStorage.setItem('leviathan-onboarding-complete', 'true');
  }, []);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem('leviathan-onboarding-complete');
    setHasSeenOnboarding(false);
    setCurrentHint(0);
    setIsOnboarding(true);
  }, []);

  return (
    <OnboardingContext.Provider
      value={{
        isOnboarding,
        currentHint,
        hasSeenOnboarding,
        startOnboarding,
        nextHint,
        prevHint,
        skipOnboarding,
        resetOnboarding,
      }}
    >
      {children}
      {isOnboarding && <OnboardingOverlay />}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (!context) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
}

function OnboardingOverlay() {
  const { currentHint, nextHint, prevHint, skipOnboarding } = useOnboarding();
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const hint = defaultHints[currentHint];

  useEffect(() => {
    // Get viewport size
    setViewportSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });

    // Find target element and get its position
    const element = document.querySelector(hint.target);
    if (element) {
      const rect = element.getBoundingClientRect();
      setTargetRect(rect);

      // Only scroll for elements not already largely visible
      const isLargeElement = rect.height > window.innerHeight * 0.8;
      if (!isLargeElement) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else {
      setTargetRect(null);
    }
  }, [hint.target]);

  // Calculate tooltip position with viewport bounds checking
  const getTooltipPosition = (): React.CSSProperties => {
    const padding = 20;
    const tooltipWidth = 320;
    const tooltipHeight = 200;
    const vw = viewportSize.width || window.innerWidth;
    const vh = viewportSize.height || window.innerHeight;

    // Default: center in viewport
    if (!targetRect) {
      return {
        top: `calc(50% - ${tooltipHeight / 2}px)`,
        left: `calc(50% - ${tooltipWidth / 2}px)`,
      };
    }

    // For large elements (full-screen sections), position tooltip in center of viewport
    const isLargeElement = targetRect.height > vh * 0.7;
    if (isLargeElement) {
      return {
        top: `calc(50% - ${tooltipHeight / 2}px)`,
        left: `calc(50% - ${tooltipWidth / 2}px)`,
      };
    }

    let top: number;
    let left: number;

    switch (hint.position) {
      case 'top':
        top = targetRect.top - tooltipHeight - padding;
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        break;
      case 'bottom':
        top = targetRect.bottom + padding;
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
        break;
      case 'left':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.left - tooltipWidth - padding;
        break;
      case 'right':
        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
        left = targetRect.right + padding;
        break;
      default:
        top = targetRect.bottom + padding;
        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
    }

    // Clamp to viewport bounds
    top = Math.max(padding, Math.min(top, vh - tooltipHeight - padding));
    left = Math.max(padding, Math.min(left, vw - tooltipWidth - padding));

    return {
      top: `${top}px`,
      left: `${left}px`,
    };
  };

  const tooltipStyle = getTooltipPosition();

  // Keyboard navigation for onboarding
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipOnboarding();
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        nextHint();
      } else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
        prevHint();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [skipOnboarding, nextHint, prevHint]);

  // Check if target is a large full-screen element
  const vh = viewportSize.height || (typeof window !== 'undefined' ? window.innerHeight : 800);
  const isLargeElement = targetRect && targetRect.height > vh * 0.7;

  return (
    <div className="fixed inset-0 z-[9998]">
      {/* Backdrop with spotlight */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm">
        {targetRect && !isLargeElement && (
          <div
            className="absolute border-2 border-[#00FFFF] rounded-lg transition-all duration-500"
            style={{
              top: targetRect.top - 8,
              left: targetRect.left - 8,
              width: targetRect.width + 16,
              height: targetRect.height + 16,
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7), 0 0 20px rgba(0, 255, 255, 0.5)',
            }}
          />
        )}
        {/* For large elements, show a central glow effect instead */}
        {isLargeElement && (
          <div
            className="absolute rounded-full transition-all duration-500 animate-pulse"
            style={{
              top: '50%',
              left: '50%',
              width: 400,
              height: 400,
              transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(circle, rgba(0, 255, 255, 0.15) 0%, transparent 70%)',
            }}
          />
        )}
      </div>

      {/* Tooltip */}
      <div
        className="absolute w-80 terminal-panel-enhanced rounded-lg overflow-hidden animate-scale-in"
        style={tooltipStyle}
      >
        {/* Header */}
        <div className="terminal-header">
          <div className="terminal-header-dot bg-red-500" />
          <div className="terminal-header-dot bg-yellow-500" />
          <div className="terminal-header-dot bg-green-500" />
          <span className="text-xs text-gray-300 ml-2">
            Hint {currentHint + 1} of {defaultHints.length}
          </span>
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="text-lg font-bold text-[#00FFFF] mb-2 text-glow">
            {hint.title}
          </h3>
          <p className="text-sm text-gray-300 mb-3 leading-relaxed">
            {hint.description}
          </p>
          {hint.action && (
            <div className="text-xs text-[#00FFFF]/70 italic flex items-center gap-2">
              <span className="inline-block w-4 h-4 border border-[#00FFFF]/50 rounded flex items-center justify-center">
                <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </span>
              {hint.action}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between p-3 border-t border-[#00FFFF]/20 bg-black/30">
          <button
            onClick={skipOnboarding}
            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
          >
            Skip tour
          </button>
          <div className="flex gap-2">
            {currentHint > 0 && (
              <button
                onClick={prevHint}
                className="px-3 py-1 text-sm text-[#00FFFF] border border-[#00FFFF]/50 rounded hover:bg-[#00FFFF]/10 transition-colors focus-ring"
              >
                Back
              </button>
            )}
            <button
              onClick={nextHint}
              className="px-3 py-1 text-sm bg-[#00FFFF] text-[#0A0F1E] rounded font-medium hover:bg-[#00CCCC] transition-colors focus-ring"
            >
              {currentHint === defaultHints.length - 1 ? 'Done' : 'Next'}
            </button>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1 pb-3">
          {defaultHints.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i === currentHint ? 'bg-[#00FFFF]' : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Keyboard hint */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <kbd className="kbd">Esc</kbd> Skip
        </span>
        <span className="flex items-center gap-1">
          <kbd className="kbd">Enter</kbd> Next
        </span>
        <span className="flex items-center gap-1">
          <kbd className="kbd">Backspace</kbd> Back
        </span>
      </div>
    </div>
  );
}

// Tooltip component for inline hints
export function HintTooltip({
  children,
  hint,
  position = 'top',
}: {
  children: ReactNode;
  hint: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}) {
  const [isVisible, setIsVisible] = useState(false);

  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute ${positionClasses[position]} z-50 px-3 py-2 text-xs text-gray-200 bg-gray-900 border border-[#00FFFF]/30 rounded-lg whitespace-nowrap animate-fade-in`}
          style={{ boxShadow: '0 0 10px rgba(0, 255, 255, 0.2)' }}
        >
          {hint}
          {/* Arrow */}
          <div
            className={`absolute w-2 h-2 bg-gray-900 border-[#00FFFF]/30 rotate-45 ${
              position === 'top' ? 'bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 border-r border-b' :
              position === 'bottom' ? 'top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 border-l border-t' :
              position === 'left' ? 'right-0 top-1/2 -translate-y-1/2 translate-x-1/2 border-t border-r' :
              'left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 border-b border-l'
            }`}
          />
        </div>
      )}
    </div>
  );
}

// Pulsing attention indicator
export function AttentionPulse({
  children,
  active = true,
  className = '',
}: {
  children: ReactNode;
  active?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      {children}
      {active && (
        <>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00FFFF] rounded-full animate-ping" />
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#00FFFF] rounded-full" />
        </>
      )}
    </div>
  );
}
