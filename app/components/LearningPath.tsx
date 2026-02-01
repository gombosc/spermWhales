'use client';

import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';

interface LearningTopic {
  id: string;
  title: string;
  description: string;
  section: string;
  icon: string;
  relatedTopics: string[];
  depth: 'beginner' | 'intermediate' | 'advanced';
}

const learningTopics: LearningTopic[] = [
  {
    id: 'anatomy',
    title: 'Whale Anatomy',
    description: 'Explore the unique physical features of sperm whales',
    section: '#viewer',
    icon: '🦴',
    relatedTopics: ['spermaceti', 'echolocation'],
    depth: 'beginner',
  },
  {
    id: 'spermaceti',
    title: 'Spermaceti Organ',
    description: 'The mysterious oil-filled organ in the whale\'s head',
    section: '#viewer',
    icon: '🧪',
    relatedTopics: ['diving', 'buoyancy'],
    depth: 'intermediate',
  },
  {
    id: 'diving',
    title: 'Deep Diving Physiology',
    description: 'How sperm whales survive crushing depths',
    section: '#dive',
    icon: '🌊',
    relatedTopics: ['anatomy', 'hunting'],
    depth: 'intermediate',
  },
  {
    id: 'echolocation',
    title: 'Echolocation & Clicks',
    description: 'The powerful biosonar system of sperm whales',
    section: '#ecology',
    icon: '📡',
    relatedTopics: ['hunting', 'communication'],
    depth: 'beginner',
  },
  {
    id: 'hunting',
    title: 'Hunting Strategies',
    description: 'How sperm whales catch giant squid in darkness',
    section: '#dive',
    icon: '🦑',
    relatedTopics: ['diving', 'echolocation'],
    depth: 'intermediate',
  },
  {
    id: 'communication',
    title: 'Whale Communication',
    description: 'Codas, dialects, and whale culture',
    section: '#ecology',
    icon: '🗣️',
    relatedTopics: ['social', 'echolocation'],
    depth: 'beginner',
  },
  {
    id: 'social',
    title: 'Social Structure',
    description: 'Matrilineal societies and family bonds',
    section: '#ecology',
    icon: '👨‍👩‍👧‍👦',
    relatedTopics: ['reproduction', 'communication'],
    depth: 'beginner',
  },
  {
    id: 'reproduction',
    title: 'Reproduction & Life Cycle',
    description: 'From calf to elder - the whale life journey',
    section: '#reproduction',
    icon: '🍼',
    relatedTopics: ['social', 'conservation'],
    depth: 'intermediate',
  },
  {
    id: 'conservation',
    title: 'Conservation Status',
    description: 'Threats and protection efforts',
    section: '#history',
    icon: '🌍',
    relatedTopics: ['history', 'ecology'],
    depth: 'beginner',
  },
  {
    id: 'history',
    title: 'Whaling History',
    description: 'The dark past of whale exploitation',
    section: '#history',
    icon: '📜',
    relatedTopics: ['conservation'],
    depth: 'intermediate',
  },
  {
    id: 'ecology',
    title: 'Ecosystem Role',
    description: 'The whale pump and carbon sequestration',
    section: '#ecology',
    icon: '♻️',
    relatedTopics: ['conservation', 'diving'],
    depth: 'advanced',
  },
  {
    id: 'buoyancy',
    title: 'Buoyancy Control',
    description: 'How whales control their depth without swim bladders',
    section: '#viewer',
    icon: '⚖️',
    relatedTopics: ['spermaceti', 'diving'],
    depth: 'advanced',
  },
];

const depthColors = {
  beginner: 'border-green-500 bg-green-500/10',
  intermediate: 'border-yellow-500 bg-yellow-500/10',
  advanced: 'border-red-500 bg-red-500/10',
};

const depthLabels = {
  beginner: 'Surface Level',
  intermediate: 'Twilight Zone',
  advanced: 'Midnight Zone',
};

export default function LearningPath() {
  const [isOpen, setIsOpen] = useState(false);
  const [exploredTopics, setExploredTopics] = useState<Set<string>>(new Set());
  const [suggestedTopics, setSuggestedTopics] = useState<LearningTopic[]>([]);
  const [currentFilter, setCurrentFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const { progress, incrementInteraction } = useProgress();

  // Load explored topics from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('explored-topics');
    if (saved) {
      setExploredTopics(new Set(JSON.parse(saved)));
    }
  }, []);

  // Save explored topics
  useEffect(() => {
    localStorage.setItem('explored-topics', JSON.stringify([...exploredTopics]));
  }, [exploredTopics]);

  // Generate suggestions based on explored topics
  useEffect(() => {
    if (exploredTopics.size === 0) {
      // Suggest beginner topics
      setSuggestedTopics(learningTopics.filter(t => t.depth === 'beginner').slice(0, 3));
    } else {
      // Find related unexplored topics
      const related = new Set<string>();
      exploredTopics.forEach(topicId => {
        const topic = learningTopics.find(t => t.id === topicId);
        if (topic) {
          topic.relatedTopics.forEach(rt => {
            if (!exploredTopics.has(rt)) {
              related.add(rt);
            }
          });
        }
      });

      const suggestions = learningTopics.filter(t => related.has(t.id)).slice(0, 3);

      // If no related topics, suggest unexplored ones
      if (suggestions.length === 0) {
        const unexplored = learningTopics.filter(t => !exploredTopics.has(t.id));
        setSuggestedTopics(unexplored.slice(0, 3));
      } else {
        setSuggestedTopics(suggestions);
      }
    }
  }, [exploredTopics]);

  const markAsExplored = (topicId: string) => {
    setExploredTopics(prev => new Set([...prev, topicId]));
    incrementInteraction();
  };

  const filteredTopics = currentFilter === 'all'
    ? learningTopics
    : learningTopics.filter(t => t.depth === currentFilter);

  const completionPercent = Math.round((exploredTopics.size / learningTopics.length) * 100);

  return (
    <>
      {/* Full Learning Path Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
          <div className="terminal-panel rounded-lg w-full max-w-4xl max-h-[85vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-[#00FFFF]/30">
              <div>
                <h2 className="text-2xl font-bold text-[#00FFFF] text-glow flex items-center gap-2">
                  <span>🧭</span> Learning Path
                </h2>
                <p className="text-sm text-gray-300 mt-1">
                  Your personalized journey through whale knowledge
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-300 hover:text-white transition-colors p-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Progress Overview */}
            <div className="p-6 bg-[#0A0F1E]/50 border-b border-[#00FFFF]/20">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-3xl font-bold text-[#00FFFF]">
                    {exploredTopics.size}/{learningTopics.length}
                  </div>
                  <div className="text-sm text-gray-300">Topics Explored</div>
                </div>

                <div className="flex-1 max-w-md">
                  <div className="flex justify-between text-xs text-gray-300 mb-1">
                    <span>Overall Progress</span>
                    <span>{completionPercent}%</span>
                  </div>
                  <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500 transition-all"
                      style={{ width: `${completionPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs mt-1">
                    <span className="text-green-500">Surface</span>
                    <span className="text-yellow-500">Twilight</span>
                    <span className="text-red-500">Midnight</span>
                  </div>
                </div>

                {/* Depth Stats */}
                <div className="flex gap-4 text-center text-xs">
                  {(['beginner', 'intermediate', 'advanced'] as const).map(depth => {
                    const total = learningTopics.filter(t => t.depth === depth).length;
                    const explored = learningTopics.filter(
                      t => t.depth === depth && exploredTopics.has(t.id)
                    ).length;
                    return (
                      <div key={depth}>
                        <div className={`text-lg font-bold ${
                          depth === 'beginner' ? 'text-green-400' :
                          depth === 'intermediate' ? 'text-yellow-400' : 'text-red-400'
                        }`}>
                          {explored}/{total}
                        </div>
                        <div className="text-gray-500 capitalize">{depth}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Filter */}
            <div className="p-4 border-b border-[#00FFFF]/20 flex gap-2">
              {(['all', 'beginner', 'intermediate', 'advanced'] as const).map(filter => (
                <button
                  key={filter}
                  onClick={() => setCurrentFilter(filter)}
                  className={`px-3 py-1 rounded-full text-xs transition-all capitalize ${
                    currentFilter === filter
                      ? 'bg-[#00FFFF] text-[#0A0F1E]'
                      : 'bg-[#00FFFF]/10 text-[#00FFFF] hover:bg-[#00FFFF]/20'
                  }`}
                >
                  {filter === 'all' ? 'All Topics' : depthLabels[filter]}
                </button>
              ))}
            </div>

            {/* Topics Grid */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTopics.map(topic => {
                  const isExplored = exploredTopics.has(topic.id);

                  return (
                    <a
                      key={topic.id}
                      href={topic.section}
                      onClick={() => {
                        markAsExplored(topic.id);
                        setIsOpen(false);
                      }}
                      className={`p-4 rounded-lg border-2 transition-all hover:scale-[1.02] ${
                        isExplored
                          ? 'border-[#00FFFF] bg-[#00FFFF]/10'
                          : depthColors[topic.depth]
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{topic.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-bold text-white">{topic.title}</h4>
                            {isExplored && (
                              <span className="text-[#00FFFF] text-sm">✓</span>
                            )}
                          </div>
                          <p className="text-xs text-gray-300 mt-1">{topic.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-xs px-2 py-0.5 rounded ${
                              topic.depth === 'beginner' ? 'bg-green-500/20 text-green-400' :
                              topic.depth === 'intermediate' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {depthLabels[topic.depth]}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Related Topics */}
                      {topic.relatedTopics.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-700/50">
                          <div className="text-xs text-gray-500">
                            Related: {topic.relatedTopics.map(rt => {
                              const related = learningTopics.find(t => t.id === rt);
                              return related ? related.title : rt;
                            }).join(', ')}
                          </div>
                        </div>
                      )}
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Suggestions Footer */}
            {suggestedTopics.length > 0 && (
              <div className="p-4 border-t border-[#00FFFF]/30 bg-[#00FFFF]/5">
                <div className="text-sm text-[#00FFFF] mb-2">Recommended Next:</div>
                <div className="flex flex-wrap gap-2">
                  {suggestedTopics.map(topic => (
                    <a
                      key={topic.id}
                      href={topic.section}
                      onClick={() => {
                        markAsExplored(topic.id);
                        setIsOpen(false);
                      }}
                      className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#00FFFF]/20 text-[#00FFFF] text-sm hover:bg-[#00FFFF]/30 transition-colors"
                    >
                      <span>{topic.icon}</span>
                      <span>{topic.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Open Learning Path Button (mobile) */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-40 lg:hidden w-12 h-12 rounded-full bg-[#0A0F1E] border border-[#00FFFF]/50 flex items-center justify-center text-xl hover:bg-[#00FFFF]/10 transition-all"
        aria-label="Open Learning Path"
      >
        🧭
      </button>
    </>
  );
}
