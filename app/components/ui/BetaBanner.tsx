'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'leviathan-beta-banner-dismissed';
const VERSION = '1.0.0-beta.1';

export default function BetaBanner() {
  const [isDismissed, setIsDismissed] = useState(true); // Start hidden to prevent flash

  useEffect(() => {
    // Check localStorage after mount
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed !== VERSION) {
      setIsDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(STORAGE_KEY, VERSION);
    setIsDismissed(true);
  };

  if (isDismissed) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-[#00FFFF]/10 via-[#0066FF]/10 to-[#00FFFF]/10 border-b border-[#00FFFF]/30 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {/* Beta Badge */}
          <span className="flex-shrink-0 px-2 py-0.5 bg-[#00FFFF]/20 border border-[#00FFFF]/50 rounded text-[#00FFFF] text-xs font-bold uppercase tracking-wider">
            Beta
          </span>

          {/* Message */}
          <p className="text-gray-300 text-sm truncate">
            <span className="hidden sm:inline">Welcome to Leviathan Terminal beta! </span>
            <span className="text-gray-400">
              <span className="hidden md:inline">Help us improve by sharing </span>
              <a
                href="https://github.com/gombosc/spermWhales/issues"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00FFFF] hover:underline"
              >
                feedback
              </a>
              <span className="hidden md:inline">.</span>
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Version */}
          <span className="hidden sm:inline text-gray-500 text-xs font-mono">
            {VERSION}
          </span>

          {/* Dismiss Button */}
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-[#00FFFF] transition-colors p-1"
            aria-label="Dismiss beta banner"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
