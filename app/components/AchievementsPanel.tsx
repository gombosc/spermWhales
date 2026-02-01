'use client';

import { useState, useEffect, useRef } from 'react';
import { useProgress } from '../context/ProgressContext';
import {
  achievements,
  rarityColors,
  rarityGlow,
  categoryIcons,
  type Achievement,
} from '../lib/achievements';

export default function AchievementsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { progress, getTotalPoints, getRank, dismissNotification } = useProgress();
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  const totalPoints = getTotalPoints();
  const rank = getRank();
  const unlockedCount = progress.unlockedAchievements.length;
  const totalCount = achievements.length;
  const progressPercent = Math.round((unlockedCount / totalCount) * 100);

  const categories = ['all', 'exploration', 'learning', 'interaction', 'mastery', 'secret'];

  const filteredAchievements = selectedCategory === 'all'
    ? achievements
    : achievements.filter(a => a.category === selectedCategory);

  const isUnlocked = (id: string) => progress.unlockedAchievements.includes(id);

  // Auto-dismiss notifications after 5 seconds
  useEffect(() => {
    if (progress.notifications.length > 0) {
      const timeout = setTimeout(() => {
        dismissNotification(progress.notifications[0].id);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [progress.notifications, dismissNotification]);

  // Focus trap for modal accessibility
  useEffect(() => {
    if (!isOpen) return;

    // Store currently focused element
    previousFocus.current = document.activeElement as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }

      // Focus trap
      if (e.key === 'Tab' && modalRef.current) {
        const focusableElements = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    // Focus the modal
    modalRef.current?.focus();

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      previousFocus.current?.focus();
    };
  }, [isOpen]);

  return (
    <>
      {/* Floating Achievement Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-2 bg-[#0A0F1E] border border-[#00FFFF]/50 rounded-lg text-[#00FFFF] hover:border-[#00FFFF] hover:bg-[#00FFFF]/10 transition-all glow-sm"
      >
        <span className="text-lg">{rank.icon}</span>
        <div className="text-left hidden sm:block">
          <div className="text-xs opacity-70">Rank</div>
          <div className="text-sm font-bold">{rank.title}</div>
        </div>
        <div className="ml-2 w-8 h-8 rounded-full bg-[#00FFFF]/20 flex items-center justify-center text-sm font-bold">
          {unlockedCount}
        </div>
      </button>

      {/* Achievement Notifications */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2">
        {progress.notifications.map((notification) => (
          <div
            key={notification.id}
            className="animate-slide-in bg-[#0A0F1E] border border-[#00FFFF] rounded-lg p-4 shadow-lg shadow-[#00FFFF]/20 flex items-center gap-3 min-w-[280px]"
            onClick={() => dismissNotification(notification.id)}
          >
            <div className="text-3xl">{notification.icon}</div>
            <div className="flex-1">
              <div className="text-xs text-[#00FFFF]">Achievement Unlocked!</div>
              <div className="font-bold text-white">{notification.title}</div>
              <div className="text-xs text-yellow-400">+{notification.points} points</div>
            </div>
            <button
              aria-label="Dismiss notification"
              className="text-gray-500 hover:text-white"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Achievements Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" role="presentation">
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="achievements-title"
            tabIndex={-1}
            className="terminal-panel rounded-lg w-full max-w-3xl max-h-[80vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#00FFFF]/30">
              <div>
                <h2 id="achievements-title" className="text-2xl font-bold text-[#00FFFF] text-glow">
                  Researcher Profile
                </h2>
                <p className="text-sm text-gray-300 mt-1">
                  Track your exploration progress
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close achievements panel"
                className="text-gray-300 hover:text-white transition-colors p-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Stats Bar */}
            <div className="p-6 bg-[#0A0F1E]/50 border-b border-[#00FFFF]/20">
              <div className="flex flex-wrap items-center justify-between gap-4">
                {/* Rank */}
                <div className="flex items-center gap-3">
                  <div className="text-4xl">{rank.icon}</div>
                  <div>
                    <div className="text-xs text-gray-300">Current Rank</div>
                    <div className="text-lg font-bold text-[#00FFFF]">{rank.title}</div>
                    {rank.nextRank && (
                      <div className="text-xs text-gray-500">
                        {rank.nextRank.pointsNeeded - totalPoints} pts to {rank.nextRank.title}
                      </div>
                    )}
                  </div>
                </div>

                {/* Points */}
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400">{totalPoints}</div>
                  <div className="text-xs text-gray-300">Total Points</div>
                </div>

                {/* Progress */}
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#00FFFF]">
                    {unlockedCount}/{totalCount}
                  </div>
                  <div className="text-xs text-gray-300">Achievements</div>
                  <div className="w-24 h-2 bg-gray-800 rounded-full mt-1 overflow-hidden">
                    <div
                      className="h-full bg-[#00FFFF] transition-all"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="text-right text-xs text-gray-300">
                  <div>Time: {Math.floor(progress.timeSpentSeconds / 60)}m</div>
                  <div>Visits: {progress.totalVisits}</div>
                  <div>Facts: {progress.factsDiscovered}</div>
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div className="p-4 border-b border-[#00FFFF]/20 flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs transition-all flex items-center gap-1 ${
                    selectedCategory === cat
                      ? 'bg-[#00FFFF] text-[#0A0F1E]'
                      : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                  }`}
                >
                  {cat !== 'all' && <span>{categoryIcons[cat as keyof typeof categoryIcons]}</span>}
                  <span className="capitalize">{cat}</span>
                </button>
              ))}
            </div>

            {/* Achievements Grid */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredAchievements.map((achievement) => {
                  const unlocked = isUnlocked(achievement.id);

                  return (
                    <div
                      key={achievement.id}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        unlocked
                          ? `${rarityColors[achievement.rarity]} ${rarityGlow[achievement.rarity]}`
                          : 'border-gray-700 bg-gray-800/30 opacity-60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`text-3xl ${!unlocked ? 'grayscale opacity-50' : ''}`}>
                          {unlocked ? achievement.icon : '🔒'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className={`font-bold truncate ${unlocked ? 'text-white' : 'text-gray-500'}`}>
                              {unlocked ? achievement.title : '???'}
                            </h4>
                            <span className={`text-xs px-2 py-0.5 rounded capitalize ${
                              unlocked
                                ? `bg-${achievement.rarity === 'legendary' ? 'yellow' : achievement.rarity === 'rare' ? 'blue' : achievement.rarity === 'uncommon' ? 'green' : 'gray'}-500/20 text-${achievement.rarity === 'legendary' ? 'yellow' : achievement.rarity === 'rare' ? 'blue' : achievement.rarity === 'uncommon' ? 'green' : 'gray'}-400`
                                : 'bg-gray-700 text-gray-500'
                            }`}>
                              {achievement.rarity}
                            </span>
                          </div>
                          <p className={`text-xs mt-1 ${unlocked ? 'text-gray-300' : 'text-gray-600'}`}>
                            {unlocked ? achievement.description : achievement.condition}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-xs ${unlocked ? 'text-yellow-400' : 'text-gray-600'}`}>
                              +{achievement.points} pts
                            </span>
                            <span className="text-xs text-gray-500">
                              {categoryIcons[achievement.category]} {achievement.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
