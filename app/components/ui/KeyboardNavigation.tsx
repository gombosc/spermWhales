'use client';

import { useEffect, useState, useCallback } from 'react';

interface Section {
  id: string;
  label: string;
}

const sections: Section[] = [
  { id: 'intro', label: 'Introduction' },
  { id: 'viewer', label: '3D Viewer' },
  { id: 'dive', label: 'Dive Simulation' },
  { id: 'size', label: 'Size Comparison' },
  { id: 'bioacoustics', label: 'Bioacoustics' },
  { id: 'intelligence', label: 'Intelligence' },
  { id: 'diet', label: 'Diet' },
  { id: 'ecology', label: 'Culture & Ecology' },
  { id: 'distribution', label: 'Distribution' },
  { id: 'reproduction', label: 'Life Cycle' },
  { id: 'history', label: 'History' },
];

export function useKeyboardNavigation() {
  const [currentSection, setCurrentSection] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const navigateToSection = useCallback((index: number) => {
    if (index >= 0 && index < sections.length) {
      setCurrentSection(index);
      const element = document.getElementById(sections[index].id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        // Set focus for accessibility
        element.setAttribute('tabindex', '-1');
        element.focus({ preventScroll: true });
      }
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture keys when typing in inputs
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
        case 'j':
          e.preventDefault();
          navigateToSection(currentSection + 1);
          break;

        case 'ArrowUp':
        case 'k':
          e.preventDefault();
          navigateToSection(currentSection - 1);
          break;

        case 'Home':
          e.preventDefault();
          navigateToSection(0);
          break;

        case 'End':
          e.preventDefault();
          navigateToSection(sections.length - 1);
          break;

        case '?':
          e.preventDefault();
          setShowShortcuts((prev) => !prev);
          break;

        case 'Escape':
          setShowShortcuts(false);
          break;

        // Number keys 1-9 and 0 for direct section navigation
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
          e.preventDefault();
          navigateToSection(parseInt(e.key) - 1);
          break;
        case '0':
          e.preventDefault();
          navigateToSection(9); // 10th section (0 = 10)
          break;
      }
    };

    // Update current section based on scroll position
    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight / 3;

      for (let i = sections.length - 1; i >= 0; i--) {
        const element = document.getElementById(sections[i].id);
        if (element && element.offsetTop <= scrollPosition) {
          setCurrentSection(i);
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [currentSection, navigateToSection]);

  return {
    currentSection,
    sections,
    navigateToSection,
    showShortcuts,
    setShowShortcuts,
  };
}

// Keyboard shortcuts modal
export function KeyboardShortcutsModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['Arrow Down', 'J'], description: 'Next section' },
    { keys: ['Arrow Up', 'K'], description: 'Previous section' },
    { keys: ['Home'], description: 'Go to top' },
    { keys: ['End'], description: 'Go to bottom' },
    { keys: ['1-0'], description: 'Jump to section (1-10)' },
    { keys: ['?'], description: 'Toggle this help' },
    { keys: ['Esc'], description: 'Close modal' },
  ];

  return (
    <div className="fixed inset-0 z-[9999] modal-backdrop flex items-center justify-center p-4">
      <div
        className="terminal-panel-enhanced rounded-lg max-w-md w-full modal-content modal-corners"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
      >
        {/* Header */}
        <div className="terminal-header">
          <div className="terminal-header-dot bg-red-500" />
          <div className="terminal-header-dot bg-yellow-500" />
          <div className="terminal-header-dot bg-green-500" />
          <span className="text-xs text-gray-300 ml-2">keyboard_shortcuts.sys</span>
        </div>

        <div className="p-6">
          <h2 id="shortcuts-title" className="text-xl font-bold text-[#00FFFF] mb-4 text-glow">
            Keyboard Shortcuts
          </h2>

          <div className="space-y-3">
            {shortcuts.map((shortcut, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 border-b border-[#00FFFF]/10 last:border-0"
              >
                <span className="text-gray-300">{shortcut.description}</span>
                <div className="flex gap-1">
                  {shortcut.keys.map((key, i) => (
                    <span key={i} className="flex items-center gap-1">
                      {i > 0 && <span className="text-gray-500 text-xs">or</span>}
                      <kbd className="kbd">{key}</kbd>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="mt-6 w-full py-2 bg-[#00FFFF] text-[#0A0F1E] rounded font-bold hover:bg-[#00CCCC] transition-colors focus-ring"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

// Section indicator (shows current position)
export function SectionIndicator({
  currentSection,
  sections,
  onNavigate,
}: {
  currentSection: number;
  sections: Section[];
  onNavigate: (index: number) => void;
}) {
  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col gap-3">
      {sections.map((section, index) => (
        <button
          key={section.id}
          onClick={() => onNavigate(index)}
          className={`group relative flex items-center justify-end transition-all duration-300 focus-ring rounded ${
            index === currentSection ? 'scale-110' : 'opacity-50 hover:opacity-100'
          }`}
          aria-label={`Go to ${section.label}`}
        >
          {/* Label (appears on hover) */}
          <span
            className={`absolute right-6 px-2 py-1 text-xs text-[#00FFFF] bg-black/80 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity ${
              index === currentSection ? 'opacity-100' : ''
            }`}
          >
            {section.label}
          </span>

          {/* Dot indicator */}
          <div
            className={`w-3 h-3 rounded-full border-2 transition-all duration-300 ${
              index === currentSection
                ? 'bg-[#00FFFF] border-[#00FFFF] biolum-glow'
                : 'border-[#00FFFF]/50 hover:border-[#00FFFF]'
            }`}
          />
        </button>
      ))}

      {/* Keyboard hint */}
      <div className="mt-4 text-center">
        <kbd className="kbd text-[10px]">?</kbd>
      </div>
    </div>
  );
}

// Skip to content link for accessibility
export function SkipToContent() {
  return (
    <a
      href="#intro"
      className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-[#00FFFF] focus:text-[#0A0F1E] focus:rounded focus:font-bold"
    >
      Skip to main content
    </a>
  );
}

// Announce section changes for screen readers
export function SectionAnnouncer({ currentSection }: { currentSection: number }) {
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    setAnnouncement(`Now viewing: ${sections[currentSection]?.label}`);
  }, [currentSection]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
    >
      {announcement}
    </div>
  );
}
