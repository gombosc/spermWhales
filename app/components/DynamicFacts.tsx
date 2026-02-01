'use client';

import { useState, useEffect, useCallback } from 'react';
import { useProgress } from '../context/ProgressContext';

interface WhaleFact {
  id: string;
  category: string;
  fact: string;
  source?: string;
}

const whaleFacts: WhaleFact[] = [
  // Anatomy Facts
  { id: '1', category: 'Anatomy', fact: 'A sperm whale\'s brain weighs about 9 kg, making it the largest brain of any animal ever known to exist.' },
  { id: '2', category: 'Anatomy', fact: 'The spermaceti organ in a sperm whale\'s head can weigh up to 2,000 kg and was historically hunted for its oil.' },
  { id: '3', category: 'Anatomy', fact: 'Sperm whales have incredibly long intestines - up to 150-200 meters, adapted for processing large amounts of squid.' },
  { id: '4', category: 'Anatomy', fact: 'A sperm whale\'s heart weighs about 125 kg and beats only 10 times per minute during deep dives.' },
  { id: '5', category: 'Anatomy', fact: 'Sperm whales have 40-52 teeth in their lower jaw only, with no functional teeth in the upper jaw.' },

  // Diving Facts
  { id: '6', category: 'Diving', fact: 'Sperm whales can hold their breath for up to 2 hours, though typical dives last 35-45 minutes.' },
  { id: '7', category: 'Diving', fact: 'The deepest confirmed sperm whale dive was 2,250 meters - deeper than most submarines can safely go!' },
  { id: '8', category: 'Diving', fact: 'During deep dives, a sperm whale\'s lungs completely collapse to prevent nitrogen absorption.' },
  { id: '9', category: 'Diving', fact: 'Sperm whales spend about 8 minutes at the surface breathing between dives, taking about 60 breaths.' },
  { id: '10', category: 'Diving', fact: 'A sperm whale\'s muscles contain 10x more myoglobin than human muscles, storing oxygen for long dives.' },

  // Echolocation Facts
  { id: '11', category: 'Echolocation', fact: 'Sperm whale clicks can reach 236 decibels - loud enough to rupture human eardrums and potentially stun prey.' },
  { id: '12', category: 'Echolocation', fact: 'When hunting, sperm whales produce up to 600 clicks per second in a rapid "buzz" for precise prey location.' },
  { id: '13', category: 'Echolocation', fact: 'Sperm whale echolocation can detect objects as small as a basketball from over 500 meters away.' },
  { id: '14', category: 'Echolocation', fact: 'Each sperm whale has a unique click pattern called a "coda" that acts like a personal name.' },
  { id: '15', category: 'Echolocation', fact: 'Sperm whale clicks are produced by forcing air through structures called "phonic lips" near the blowhole.' },

  // Social Facts
  { id: '16', category: 'Social', fact: 'Female sperm whales live in matrilineal groups of 10-20 individuals and may never leave their family.' },
  { id: '17', category: 'Social', fact: 'Sperm whale "babysitters" watch calves at the surface while mothers hunt in the deep - true communal parenting!' },
  { id: '18', category: 'Social', fact: 'Male sperm whales leave their birth group around age 10-12 and become increasingly solitary with age.' },
  { id: '19', category: 'Social', fact: 'Sperm whale families have distinct dialects, with different click patterns identifying their clan.' },
  { id: '20', category: 'Social', fact: 'Grandmother whales continue nursing calves that aren\'t their own - a rare example of menopause in animals.' },

  // Hunting Facts
  { id: '21', category: 'Hunting', fact: 'A sperm whale eats about 900 kg of food per day - equivalent to 4,500 hamburgers!' },
  { id: '22', category: 'Hunting', fact: 'Giant squid sucker scars on sperm whale skin tell stories of epic battles in the deep ocean.' },
  { id: '23', category: 'Hunting', fact: 'Sperm whales hunt in complete darkness, relying entirely on echolocation to find prey.' },
  { id: '24', category: 'Hunting', fact: 'Sperm whales have been observed hunting cooperatively, herding squid together for easier capture.' },
  { id: '25', category: 'Hunting', fact: 'The largest prey item found in a sperm whale stomach was a 12-meter giant squid!' },

  // Reproduction Facts
  { id: '26', category: 'Reproduction', fact: 'Sperm whale pregnancy lasts 14-16 months, with calves born tail-first to prevent drowning.' },
  { id: '27', category: 'Reproduction', fact: 'Newborn sperm whales are already 4 meters long and weigh about 1 ton at birth.' },
  { id: '28', category: 'Reproduction', fact: 'Sperm whale nursing can last up to 13 years - one of the longest nursing periods in the animal kingdom.' },
  { id: '29', category: 'Reproduction', fact: 'Male sperm whales may not breed until they\'re 25 years old, despite reaching sexual maturity at 10.' },
  { id: '30', category: 'Reproduction', fact: 'Female sperm whales typically give birth every 4-6 years, producing maybe 5-7 calves in their lifetime.' },

  // Conservation Facts
  { id: '31', category: 'Conservation', fact: 'Over 1 million sperm whales were killed during industrial whaling between 1700-1980.' },
  { id: '32', category: 'Conservation', fact: 'A single sperm whale sequesters about 40,000 tons of carbon over its lifetime through the "whale pump."' },
  { id: '33', category: 'Conservation', fact: 'Sperm whales are worth more for climate protection alive than dead - $2 million per whale by some estimates.' },
  { id: '34', category: 'Conservation', fact: 'Ship noise has increased 10-fold in 50 years, interfering with sperm whale communication.' },
  { id: '35', category: 'Conservation', fact: 'Current sperm whale population is estimated at 300,000-450,000, slowly recovering from whaling.' },

  // Amazing Facts
  { id: '36', category: 'Amazing', fact: 'Sperm whales can sleep vertically, bobbing near the surface in groups - it\'s called "logging."' },
  { id: '37', category: 'Amazing', fact: 'Sperm whale poop is so valuable (ambergris) that it was once worth more than gold by weight.' },
  { id: '38', category: 'Amazing', fact: 'Sperm whales have been observed teaching behaviors to each other - true cultural transmission!' },
  { id: '39', category: 'Amazing', fact: 'The Essex was sunk by a sperm whale in 1820, inspiring Herman Melville\'s Moby Dick.' },
  { id: '40', category: 'Amazing', fact: 'Sperm whales have existed for over 20 million years - they\'ve seen the rise of many land species!' },
];

const categories = ['All', ...new Set(whaleFacts.map(f => f.category))];

export default function DynamicFacts() {
  const [currentFact, setCurrentFact] = useState<WhaleFact | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isVisible, setIsVisible] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [seenFacts, setSeenFacts] = useState<Set<string>>(new Set());
  const { discoverFact, incrementInteraction } = useProgress();

  const getRandomFact = useCallback(() => {
    const filtered = selectedCategory === 'All'
      ? whaleFacts
      : whaleFacts.filter(f => f.category === selectedCategory);

    // Try to show unseen facts first
    const unseen = filtered.filter(f => !seenFacts.has(f.id));
    const pool = unseen.length > 0 ? unseen : filtered;

    const randomFact = pool[Math.floor(Math.random() * pool.length)];
    setCurrentFact(randomFact);

    // Track discovery for achievements
    if (!seenFacts.has(randomFact.id)) {
      discoverFact();
    }

    setSeenFacts(prev => new Set([...prev, randomFact.id]));
    setIsVisible(true);
  }, [selectedCategory, seenFacts, discoverFact]);

  useEffect(() => {
    getRandomFact();
  }, []);

  useEffect(() => {
    if (autoPlay) {
      const interval = setInterval(() => {
        setIsVisible(false);
        setTimeout(getRandomFact, 500);
      }, 8000);
      return () => clearInterval(interval);
    }
  }, [autoPlay, getRandomFact]);

  const handleNewFact = () => {
    setIsVisible(false);
    incrementInteraction();
    setTimeout(getRandomFact, 300);
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setSeenFacts(new Set());
    setTimeout(() => {
      setIsVisible(false);
      setTimeout(getRandomFact, 300);
    }, 100);
  };

  const progress = Math.round((seenFacts.size / whaleFacts.length) * 100);

  return (
    <section className="py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="terminal-panel p-6 rounded-lg">
          {/* Header */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#00FFFF] text-glow flex items-center gap-2">
                <span className="text-2xl">💡</span>
                Did You Know?
              </h3>
              <p className="text-sm text-gray-300 mt-1">
                Random facts about Earth&apos;s largest toothed predator
              </p>
            </div>

            {/* Progress */}
            <div className="text-right">
              <div className="text-xs text-gray-300 mb-1">
                Facts discovered: {seenFacts.size}/{whaleFacts.length}
              </div>
              <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#00FFFF] transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`px-3 py-1 rounded-full text-xs transition-all ${
                  selectedCategory === category
                    ? 'bg-[#00FFFF] text-[#0A0F1E]'
                    : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Fact Display */}
          <div
            className={`min-h-[120px] p-6 bg-[#00FFFF]/5 rounded-lg border border-[#00FFFF]/20 flex items-center justify-center transition-all duration-300 ${
              isVisible ? 'opacity-100 transform translate-y-0' : 'opacity-0 transform translate-y-4'
            }`}
          >
            {currentFact && (
              <div className="text-center">
                <span className="inline-block px-2 py-1 bg-[#00FFFF]/20 text-[#00FFFF] text-xs rounded mb-3">
                  {currentFact.category}
                </span>
                <p className="text-lg text-gray-200 leading-relaxed">
                  {currentFact.fact}
                </p>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
            <button
              onClick={handleNewFact}
              className="flex items-center gap-2 px-6 py-2 bg-[#00FFFF] text-[#0A0F1E] rounded-lg font-medium hover:bg-[#00CCCC] transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              New Fact
            </button>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoPlay}
                onChange={(e) => setAutoPlay(e.target.checked)}
                className="w-4 h-4 accent-[#00FFFF]"
              />
              <span className="text-sm text-gray-300">Auto-cycle (8s)</span>
            </label>

            <div className="text-xs text-gray-500">
              {seenFacts.size === whaleFacts.length && (
                <span className="text-[#00FFFF]">🎉 You&apos;ve seen all facts!</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
