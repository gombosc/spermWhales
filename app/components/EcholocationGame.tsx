'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useProgress } from '../context/ProgressContext';

interface Target {
  id: string;
  x: number;
  y: number;
  type: 'squid' | 'fish' | 'debris' | 'whale';
  revealed: boolean;
  found: boolean;
  distance: number;
}

interface GameStats {
  score: number;
  clicks: number;
  preyFound: number;
  accuracy: number;
  bestScore: number;
}

const targetTypes = {
  squid: { emoji: '🦑', points: 100, label: 'Giant Squid' },
  fish: { emoji: '🐟', points: 50, label: 'Deep-sea Fish' },
  debris: { emoji: '💩', points: -20, label: 'Debris (Avoid!)' },
  whale: { emoji: '🐋', points: 75, label: 'Fellow Whale' },
};

const GAME_DURATION = 45; // seconds
const REVEAL_DURATION = 1500; // ms
const MAX_CLICKS_PER_ROUND = 15;

export default function EcholocationGame() {
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'ended'>('idle');
  const [targets, setTargets] = useState<Target[]>([]);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    clicks: 0,
    preyFound: 0,
    accuracy: 0,
    bestScore: 0,
  });
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [sonarPulse, setSonarPulse] = useState<{ x: number; y: number } | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [showInstructions, setShowInstructions] = useState(true);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const { updateEcholocationScore, incrementInteraction } = useProgress();

  const generateTargets = useCallback(() => {
    const targetCount = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 8 : 12;
    const debrisCount = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 2 : 4;

    const newTargets: Target[] = [];

    // Add prey targets
    for (let i = 0; i < targetCount; i++) {
      const type = Math.random() > 0.3 ? 'squid' : Math.random() > 0.5 ? 'fish' : 'whale';
      newTargets.push({
        id: `target-${i}`,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 80,
        type,
        revealed: false,
        found: false,
        distance: 0,
      });
    }

    // Add debris (negative points)
    for (let i = 0; i < debrisCount; i++) {
      newTargets.push({
        id: `debris-${i}`,
        x: 10 + Math.random() * 80,
        y: 10 + Math.random() * 80,
        type: 'debris',
        revealed: false,
        found: false,
        distance: 0,
      });
    }

    return newTargets;
  }, [difficulty]);

  const playClickSound = useCallback((frequency: number = 1000) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }

    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.1);
  }, []);

  const startGame = () => {
    setTargets(generateTargets());
    setStats({
      score: 0,
      clicks: 0,
      preyFound: 0,
      accuracy: 0,
      bestScore: stats.bestScore,
    });
    setTimeLeft(GAME_DURATION);
    setGameState('playing');
    setShowInstructions(false);
  };

  const endGame = useCallback(() => {
    setGameState('ended');
    setStats(prev => {
      const finalScore = prev.score;
      const newBestScore = Math.max(prev.bestScore, finalScore);

      // Update achievement progress
      updateEcholocationScore(finalScore);

      return {
        ...prev,
        accuracy: prev.clicks > 0 ? Math.round((prev.preyFound / prev.clicks) * 100) : 0,
        bestScore: newBestScore,
      };
    });
  }, [updateEcholocationScore]);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, endGame]);

  // Check if out of clicks
  useEffect(() => {
    if (gameState === 'playing' && stats.clicks >= MAX_CLICKS_PER_ROUND) {
      endGame();
    }
  }, [stats.clicks, gameState, endGame]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameState !== 'playing' || !gameAreaRef.current) return;

    const rect = gameAreaRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Set sonar pulse position
    setSonarPulse({ x: clickX, y: clickY });
    setTimeout(() => setSonarPulse(null), 1000);

    // Play click sound and track interaction
    playClickSound(800 + Math.random() * 400);
    incrementInteraction();

    // Calculate distances and reveal nearby targets
    const revealRadius = difficulty === 'easy' ? 25 : difficulty === 'medium' ? 18 : 12;

    setTargets(prev => prev.map(target => {
      const distance = Math.sqrt(
        Math.pow(target.x - clickX, 2) + Math.pow(target.y - clickY, 2)
      );

      if (distance < revealRadius && !target.found) {
        // Target found!
        const points = targetTypes[target.type].points;

        // Update stats
        setStats(s => ({
          ...s,
          score: s.score + points,
          preyFound: target.type !== 'debris' ? s.preyFound + 1 : s.preyFound,
        }));

        // Play different sound for debris
        if (target.type === 'debris') {
          playClickSound(200);
        } else {
          playClickSound(1200);
        }

        return { ...target, revealed: true, found: true, distance };
      } else if (distance < revealRadius * 1.5 && !target.revealed && !target.found) {
        // Target nearby, reveal temporarily
        setTimeout(() => {
          setTargets(t => t.map(tt =>
            tt.id === target.id && !tt.found ? { ...tt, revealed: false } : tt
          ));
        }, REVEAL_DURATION);

        return { ...target, revealed: true, distance };
      }

      return { ...target, distance };
    }));

    setStats(prev => ({ ...prev, clicks: prev.clicks + 1 }));
  };

  const getDistanceIndicator = (distance: number) => {
    if (distance < 15) return { color: 'text-red-400', text: 'VERY CLOSE!' };
    if (distance < 30) return { color: 'text-yellow-400', text: 'Close' };
    if (distance < 50) return { color: 'text-green-400', text: 'Nearby' };
    return { color: 'text-gray-500', text: '' };
  };

  return (
    <section className="py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="terminal-panel p-6 rounded-lg">
          {/* Header */}
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-[#00FFFF] text-glow flex items-center justify-center gap-2">
              <span className="text-3xl">📡</span>
              Echolocation Simulator
            </h3>
            <p className="text-sm text-gray-300 mt-2">
              Experience how sperm whales hunt in the deep ocean darkness
            </p>
          </div>

          {/* Instructions */}
          {showInstructions && gameState === 'idle' && (
            <div className="bg-[#00FFFF]/5 border border-[#00FFFF]/20 rounded-lg p-4 mb-6">
              <h4 className="text-[#00FFFF] font-bold mb-2">How to Play:</h4>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• Click anywhere in the dark ocean to send echolocation clicks</li>
                <li>• Find hidden prey (squid, fish, whales) before time runs out</li>
                <li>• Avoid debris - it costs points!</li>
                <li>• You have limited clicks, so use them wisely</li>
                <li>• Higher difficulty = smaller detection radius</li>
              </ul>
            </div>
          )}

          {/* Game Stats Bar */}
          {gameState !== 'idle' && (
            <div className="flex flex-wrap justify-between gap-4 mb-4 p-3 bg-[#0A0F1E] rounded-lg">
              <div className="text-center">
                <div className="text-xs text-gray-300">Score</div>
                <div className="text-xl font-bold text-[#00FFFF]">{stats.score}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-300">Time</div>
                <div className={`text-xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>
                  {timeLeft}s
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-300">Clicks Left</div>
                <div className="text-xl font-bold text-yellow-400">
                  {MAX_CLICKS_PER_ROUND - stats.clicks}
                </div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-300">Prey Found</div>
                <div className="text-xl font-bold text-green-400">{stats.preyFound}</div>
              </div>
            </div>
          )}

          {/* Game Area */}
          <div
            ref={gameAreaRef}
            onClick={handleClick}
            className={`relative w-full h-80 md:h-96 rounded-lg overflow-hidden cursor-crosshair ${
              gameState === 'playing' ? 'bg-[#000510]' : 'bg-[#0A0F1E]'
            }`}
            style={{
              background: gameState === 'playing'
                ? 'radial-gradient(ellipse at center, #001020 0%, #000510 50%, #000005 100%)'
                : undefined,
            }}
          >
            {/* Sonar Pulse Animation */}
            {sonarPulse && (
              <div
                className="absolute pointer-events-none"
                style={{ left: `${sonarPulse.x}%`, top: `${sonarPulse.y}%` }}
              >
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00FFFF]"
                    style={{
                      width: `${40 + i * 30}px`,
                      height: `${40 + i * 30}px`,
                      opacity: 0.5 - i * 0.15,
                      animation: `sonar 1s ease-out ${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            )}

            {/* Targets */}
            {targets.map(target => (
              <div
                key={target.id}
                className={`absolute transition-all duration-300 ${
                  target.revealed || target.found
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-0'
                } ${target.found ? 'pointer-events-none' : ''}`}
                style={{
                  left: `${target.x}%`,
                  top: `${target.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <span className={`text-3xl ${target.found ? 'animate-bounce' : ''}`}>
                  {targetTypes[target.type].emoji}
                </span>
                {target.found && (
                  <div className={`absolute top-full left-1/2 -translate-x-1/2 text-xs whitespace-nowrap ${
                    targetTypes[target.type].points > 0 ? 'text-green-400' : 'text-red-400'
                  }`}>
                    {targetTypes[target.type].points > 0 ? '+' : ''}{targetTypes[target.type].points}
                  </div>
                )}
              </div>
            ))}

            {/* Idle State */}
            {gameState === 'idle' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-6xl mb-4 animate-pulse">🐋</div>
                <p className="text-gray-300 mb-4">Ready to hunt in the deep?</p>

                {/* Difficulty Selection */}
                <div className="flex gap-2 mb-4">
                  {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button
                      key={d}
                      onClick={(e) => { e.stopPropagation(); setDifficulty(d); }}
                      className={`px-3 py-1 rounded text-xs transition-all ${
                        difficulty === d
                          ? 'bg-[#00FFFF] text-[#0A0F1E]'
                          : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                      }`}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </button>
                  ))}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); startGame(); }}
                  className="px-8 py-3 bg-[#00FFFF] text-[#0A0F1E] rounded-lg font-bold hover:bg-[#00CCCC] transition-colors"
                >
                  Start Hunt
                </button>
              </div>
            )}

            {/* End State */}
            {gameState === 'ended' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                <h4 className="text-2xl font-bold text-[#00FFFF] mb-2">Hunt Complete!</h4>

                <div className="grid grid-cols-2 gap-4 mb-6 text-center">
                  <div>
                    <div className="text-3xl font-bold text-[#00FFFF]">{stats.score}</div>
                    <div className="text-xs text-gray-300">Final Score</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold text-yellow-400">{stats.accuracy}%</div>
                    <div className="text-xs text-gray-300">Accuracy</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-green-400">{stats.preyFound}</div>
                    <div className="text-xs text-gray-300">Prey Found</div>
                  </div>
                  <div>
                    <div className="text-xl font-bold text-purple-400">{stats.bestScore}</div>
                    <div className="text-xs text-gray-300">Best Score</div>
                  </div>
                </div>

                {stats.score === stats.bestScore && stats.score > 0 && (
                  <div className="text-yellow-400 text-sm mb-4">🏆 New Best Score!</div>
                )}

                <button
                  onClick={(e) => { e.stopPropagation(); startGame(); }}
                  className="px-8 py-3 bg-[#00FFFF] text-[#0A0F1E] rounded-lg font-bold hover:bg-[#00CCCC] transition-colors"
                >
                  Hunt Again
                </button>
              </div>
            )}

            {/* Playing Hint */}
            {gameState === 'playing' && stats.clicks === 0 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-gray-500 animate-pulse">
                Click to send echolocation pulses
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="mt-4 flex flex-wrap justify-center gap-4 text-xs text-gray-300">
            {Object.entries(targetTypes).map(([key, value]) => (
              <div key={key} className="flex items-center gap-1">
                <span>{value.emoji}</span>
                <span>{value.label}</span>
                <span className={value.points > 0 ? 'text-green-400' : 'text-red-400'}>
                  ({value.points > 0 ? '+' : ''}{value.points})
                </span>
              </div>
            ))}
          </div>

          {/* Educational Note */}
          <div className="mt-6 p-4 bg-[#00FFFF]/5 rounded-lg border border-[#00FFFF]/20 text-sm text-gray-300">
            <strong className="text-[#00FFFF]">Did you know?</strong> Real sperm whales use echolocation
            to hunt in complete darkness at depths of over 1,000 meters. They produce clicks up to 236 decibels
            and can detect prey as small as a basketball from 500 meters away!
          </div>
        </div>
      </div>
    </section>
  );
}
