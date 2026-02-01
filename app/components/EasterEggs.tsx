'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useProgress } from '../context/ProgressContext';

// Konami Code: up up down down left right left right b a
const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// Secret word: MOBY
const MOBY_CODE = ['m', 'o', 'b', 'y'];

interface EasterEggMessage {
  id: string;
  title: string;
  message: string;
  icon: string;
}

const easterEggMessages: Record<string, EasterEggMessage> = {
  konami: {
    id: 'konami',
    title: 'Konami Code Activated!',
    message: 'You\'ve unlocked the secret whale mode! The ancient gaming gods approve. Fun fact: Sperm whales can hold their breath for up to 2 hours - try that with your NES controller!',
    icon: '🎮',
  },
  moby: {
    id: 'moby',
    title: 'Call Me Ishmael...',
    message: '"There she blows! - there she blows! A hump like a snow-hill! It is Moby Dick!" - You\'ve found the literary easter egg! Herman Melville\'s classic was inspired by real sperm whale attacks on whaling ships.',
    icon: '📖',
  },
  click42: {
    id: 'click42',
    title: '42 Clicks!',
    message: 'The answer to life, the universe, and whale echolocation. Did you know sperm whale clicks are precisely timed with microsecond accuracy? You\'ve got patience!',
    icon: '🌌',
  },
  midnight: {
    id: 'midnight',
    title: 'Night Owl Researcher',
    message: 'Burning the midnight oil for whale research? Sperm whales are most active at night too, hunting in the darkness of the deep. You\'re kindred spirits!',
    icon: '🦉',
  },
  scrollmaster: {
    id: 'scrollmaster',
    title: 'Scroll Master',
    message: 'You\'ve scrolled the equivalent of 3 whale lengths! A sperm whale is about 18 meters long. You\'re becoming an expert diver!',
    icon: '📜',
  },
  whalewhisper: {
    id: 'whalewhisper',
    title: 'Whale Whisperer',
    message: 'Psst... the whales wanted me to tell you: thank you for learning about us. Every person who understands us is one more voice for ocean conservation.',
    icon: '🤫',
  },
};

export default function EasterEggs() {
  const [activeEasterEgg, setActiveEasterEgg] = useState<EasterEggMessage | null>(null);
  const [konamiProgress, setKonamiProgress] = useState<number>(0);
  const [mobyProgress, setMobyProgress] = useState<number>(0);
  const [clickCount, setClickCount] = useState(0);
  const [scrollDistance, setScrollDistance] = useState(0);
  const [whaleWhisperShown, setWhaleWhisperShown] = useState(false);

  const { findEasterEgg, progress } = useProgress();
  const hasTriggeredRef = useRef<Set<string>>(new Set());

  // Track key presses for Konami Code
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;

      // Konami Code check
      if (key === KONAMI_CODE[konamiProgress]) {
        const newProgress = konamiProgress + 1;
        setKonamiProgress(newProgress);

        if (newProgress === KONAMI_CODE.length) {
          triggerEasterEgg('konami');
          setKonamiProgress(0);
        }
      } else if (key === KONAMI_CODE[0]) {
        setKonamiProgress(1);
      } else {
        setKonamiProgress(0);
      }

      // Moby Code check
      const lowerKey = key.toLowerCase();
      if (lowerKey === MOBY_CODE[mobyProgress]) {
        const newProgress = mobyProgress + 1;
        setMobyProgress(newProgress);

        if (newProgress === MOBY_CODE.length) {
          triggerEasterEgg('moby');
          setMobyProgress(0);
        }
      } else if (lowerKey === MOBY_CODE[0]) {
        setMobyProgress(1);
      } else {
        setMobyProgress(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [konamiProgress, mobyProgress]);

  // Track click count
  useEffect(() => {
    const handleClick = () => {
      setClickCount(prev => prev + 1);
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);

  // Check for 42 clicks easter egg
  useEffect(() => {
    if (clickCount === 42 && !hasTriggeredRef.current.has('click42')) {
      triggerEasterEgg('click42');
    }
  }, [clickCount]);

  // Track scroll distance
  useEffect(() => {
    const handleScroll = () => {
      setScrollDistance(prev => prev + 1);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Check for scroll master easter egg (54 meters = 3 whale lengths in scroll distance)
  useEffect(() => {
    if (scrollDistance > 5400 && !hasTriggeredRef.current.has('scrollmaster')) {
      triggerEasterEgg('scrollmaster');
    }
  }, [scrollDistance]);

  // Check for night owl easter egg
  useEffect(() => {
    const hour = new Date().getHours();
    if ((hour >= 0 && hour < 5) && !hasTriggeredRef.current.has('midnight')) {
      setTimeout(() => {
        triggerEasterEgg('midnight');
      }, 10000); // Show after 10 seconds of being on the site at night
    }
  }, []);

  // Whale whisper - random chance after spending time on site
  useEffect(() => {
    if (progress.timeSpentSeconds > 180 && !whaleWhisperShown && Math.random() > 0.95) {
      setWhaleWhisperShown(true);
      setTimeout(() => {
        if (!hasTriggeredRef.current.has('whalewhisper')) {
          triggerEasterEgg('whalewhisper');
        }
      }, 5000);
    }
  }, [progress.timeSpentSeconds, whaleWhisperShown]);

  const triggerEasterEgg = useCallback((id: string) => {
    if (hasTriggeredRef.current.has(id)) return;

    hasTriggeredRef.current.add(id);
    const egg = easterEggMessages[id];
    if (egg) {
      setActiveEasterEgg(egg);

      // Register with progress system
      if (id === 'konami') findEasterEgg('konami');
      if (id === 'moby') findEasterEgg('moby');
    }
  }, [findEasterEgg]);

  const dismissEasterEgg = () => {
    setActiveEasterEgg(null);
  };

  if (!activeEasterEgg) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 animate-fade-in">
      <div className="terminal-panel rounded-lg max-w-md w-full overflow-hidden border-2 border-yellow-500 shadow-lg shadow-yellow-500/30">
        {/* Special Effects Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-yellow-400 rounded-full animate-ping"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
              }}
            />
          ))}
        </div>

        {/* Header */}
        <div className="relative p-4 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 border-b border-yellow-500/30">
          <div className="flex items-center gap-3">
            <span className="text-4xl animate-bounce">{activeEasterEgg.icon}</span>
            <div>
              <div className="text-xs text-yellow-400 uppercase tracking-wider">Secret Discovered!</div>
              <h3 className="text-xl font-bold text-white">{activeEasterEgg.title}</h3>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative p-6">
          <p className="text-gray-300 leading-relaxed">{activeEasterEgg.message}</p>

          {/* Achievement Badge */}
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-center gap-3">
            <div className="text-2xl">🏆</div>
            <div>
              <div className="text-sm font-bold text-yellow-400">Achievement Unlocked!</div>
              <div className="text-xs text-gray-300">
                You found a hidden secret. Keep exploring!
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative p-4 border-t border-yellow-500/20 flex justify-end">
          <button
            onClick={dismissEasterEgg}
            className="px-6 py-2 bg-yellow-500 text-[#0A0F1E] rounded-lg font-bold hover:bg-yellow-400 transition-colors"
          >
            Awesome!
          </button>
        </div>
      </div>
    </div>
  );
}

// Hidden whale ASCII art that appears in console
export function initConsoleEasterEgg() {
  console.log(`
%c
   ,
  /|      __
 / |   ,-~ /
Y  | /  Y /
|  |/  /  |          🐋 Leviathan Terminal
|_,-'~/^-'           You found the console easter egg!
 //^\\\\//^\\\\
                     Type 'whale()' for a surprise...

%c
Sperm whales (Physeter macrocephalus) are the largest
toothed predators on Earth. They can dive to depths
of 3,000 meters and hold their breath for 2 hours!

Learn more at the Leviathan Terminal.
`, 'color: #00FFFF; font-family: monospace;', 'color: #888;');

  // Add global whale function
  (window as unknown as { whale: () => void }).whale = () => {
    console.log('%c🐋 WHALE ACTIVATED! 🐋', 'font-size: 24px; color: #00FFFF;');
    console.log('%cYou are now an honorary cetologist!', 'color: #00FF88;');
    console.log('%cDid you know? Sperm whale echolocation clicks can reach 236 dB - loud enough to rupture human eardrums!', 'color: #888;');
  };
}
