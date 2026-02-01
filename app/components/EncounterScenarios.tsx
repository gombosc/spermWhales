'use client';

import { useState, useEffect, useCallback } from 'react';

interface Encounter {
  id: string;
  depth: [number, number]; // min, max depth
  title: string;
  description: string;
  creature: string;
  creatureEmoji: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  behavior: string;
  outcome: string;
}

const encounters: Encounter[] = [
  // Surface Encounters (0-200m)
  {
    id: 'logging_pod',
    depth: [0, 50],
    title: 'Resting Pod',
    description: 'A pod of sperm whales is "logging" - sleeping vertically at the surface with only their blowholes exposed.',
    creature: 'Sperm Whale Pod',
    creatureEmoji: '🐋🐋🐋',
    rarity: 'uncommon',
    behavior: 'The whales drift silently, completely motionless. Scientists call this "logging" because they look like floating logs.',
    outcome: 'The pod slowly awakens and begins their synchronized breathing ritual before the next dive.',
  },
  {
    id: 'calf_play',
    depth: [0, 100],
    title: 'Playful Calf',
    description: 'A young calf is practicing its tail slaps while its mother feeds nearby.',
    creature: 'Whale Calf',
    creatureEmoji: '🐋',
    rarity: 'common',
    behavior: 'The calf breaches repeatedly, creating impressive splashes. Calves stay near the surface while mothers dive deep.',
    outcome: 'An older female approaches to babysit while the mother prepares for her next foraging dive.',
  },

  // Twilight Zone (200-1000m)
  {
    id: 'bioluminescent_storm',
    depth: [300, 600],
    title: 'Bioluminescent Storm',
    description: 'Disturbed plankton creates a swirling display of blue-green bioluminescence around a diving whale.',
    creature: 'Bioluminescent Plankton',
    creatureEmoji: '✨',
    rarity: 'uncommon',
    behavior: 'The whale\'s movements trigger cascading waves of light. In the dark ocean, this is nature\'s light show.',
    outcome: 'The whale continues descending, leaving a glowing trail that slowly fades into darkness.',
  },
  {
    id: 'lanternfish_school',
    depth: [400, 800],
    title: 'Lanternfish Migration',
    description: 'Millions of lanternfish are making their daily vertical migration to the surface.',
    creature: 'Lanternfish School',
    creatureEmoji: '🐟✨',
    rarity: 'common',
    behavior: 'This is the largest animal migration on Earth, happening every day. The fish rise at night to feed.',
    outcome: 'A passing whale opportunistically gulps several mouthfuls of the nutritious fish.',
  },
  {
    id: 'oarfish',
    depth: [500, 1000],
    title: 'Serpent of the Deep',
    description: 'A giant oarfish, over 10 meters long, undulates through the twilight zone.',
    creature: 'Giant Oarfish',
    creatureEmoji: '🐍',
    rarity: 'rare',
    behavior: 'The rarely-seen oarfish moves with ethereal grace. It\'s likely the origin of sea serpent legends.',
    outcome: 'The oarfish disappears into the gloom, a reminder of how little we know about the deep ocean.',
  },

  // Midnight Zone (1000-3000m)
  {
    id: 'giant_squid_hunt',
    depth: [800, 1500],
    title: 'Giant Squid Encounter',
    description: 'A massive giant squid detected by echolocation - the whale\'s primary prey!',
    creature: 'Giant Squid',
    creatureEmoji: '🦑',
    rarity: 'uncommon',
    behavior: 'The squid\'s eyes - the largest in the animal kingdom - detect the approaching predator. A battle begins!',
    outcome: 'After a fierce struggle, the whale surfaces with fresh sucker scars but a full stomach.',
  },
  {
    id: 'colossal_squid',
    depth: [1500, 2500],
    title: 'Colossal Squid',
    description: 'An even larger target - the colossal squid with its rotating hooks instead of suckers.',
    creature: 'Colossal Squid',
    creatureEmoji: '🦑👹',
    rarity: 'rare',
    behavior: 'This Antarctic giant is armed with swiveling hooks that can cause serious injuries. A dangerous opponent.',
    outcome: 'The whale decides this prey is too risky and searches for easier targets.',
  },
  {
    id: 'vampire_squid',
    depth: [600, 1200],
    title: 'Vampire Squid',
    description: 'A vampire squid turns itself inside-out to reveal its bioluminescent spines.',
    creature: 'Vampire Squid',
    creatureEmoji: '🦇🦑',
    rarity: 'uncommon',
    behavior: 'Despite its name, this creature feeds on "marine snow" - falling organic debris. Its defense is impressive though!',
    outcome: 'The whale ignores this small, unappetizing creature and continues its descent.',
  },
  {
    id: 'sperm_whale_pod_hunt',
    depth: [1000, 2000],
    title: 'Coordinated Hunt',
    description: 'Multiple whales are hunting cooperatively, using echolocation to herd squid together.',
    creature: 'Whale Hunting Pod',
    creatureEmoji: '🐋🐋',
    rarity: 'rare',
    behavior: 'The whales take turns diving and attacking, preventing prey escape. This is sophisticated teamwork!',
    outcome: 'The hunt is successful - each whale feeds well before beginning the long ascent.',
  },
  {
    id: 'gulper_eel',
    depth: [1500, 3000],
    title: 'Gulper Eel',
    description: 'A bizarre gulper eel with its enormous mouth floats past.',
    creature: 'Gulper Eel',
    creatureEmoji: '🐟😮',
    rarity: 'uncommon',
    behavior: 'Its jaw can unhinge to swallow prey larger than itself. A strange adaptation for the food-scarce deep.',
    outcome: 'The eel drifts away, mouth agape, waiting for its next meal to float by.',
  },
  {
    id: 'dumbo_octopus',
    depth: [2000, 3000],
    title: 'Dumbo Octopus',
    description: 'A rare dumbo octopus flaps its ear-like fins through the abyss.',
    creature: 'Dumbo Octopus',
    creatureEmoji: '🐙',
    rarity: 'rare',
    behavior: 'Named for its resemblance to Disney\'s Dumbo, this deepest-living octopus hovers gracefully.',
    outcome: 'The adorable creature floats away, completely unbothered by the whale\'s presence.',
  },
  {
    id: 'anglerfish',
    depth: [1000, 2500],
    title: 'Anglerfish Lure',
    description: 'A female anglerfish\'s bioluminescent lure glows in the darkness.',
    creature: 'Anglerfish',
    creatureEmoji: '🐡💡',
    rarity: 'common',
    behavior: 'The male anglerfish fuses permanently to the female, becoming a parasitic sperm bank. Nature is weird.',
    outcome: 'The tiny anglerfish is far too small to interest the whale.',
  },
  {
    id: 'sixgill_shark',
    depth: [1500, 2500],
    title: 'Ancient Predator',
    description: 'A massive sixgill shark, a prehistoric species, passes silently.',
    creature: 'Sixgill Shark',
    creatureEmoji: '🦈',
    rarity: 'rare',
    behavior: 'This ancient shark species has remained unchanged for millions of years. It watches with ancient eyes.',
    outcome: 'The shark recognizes the whale as too large to challenge and continues its patrol.',
  },
  {
    id: 'whale_fall',
    depth: [2000, 3000],
    title: 'Whale Fall Discovery',
    description: 'The skeleton of a long-dead whale creates an oasis of life on the seafloor.',
    creature: 'Whale Fall Ecosystem',
    creatureEmoji: '🦴🦐',
    rarity: 'legendary',
    behavior: 'Bone-eating worms, crabs, and unique bacteria have created a thriving community that will last decades.',
    outcome: 'A somber reminder that even in death, whales give life to the deep ocean community.',
  },
  {
    id: 'hydrothermal_vent',
    depth: [2500, 3000],
    title: 'Hydrothermal Vent',
    description: 'A hydrothermal vent community thrives in complete darkness, powered by Earth\'s heat.',
    creature: 'Vent Community',
    creatureEmoji: '🌋🦐',
    rarity: 'legendary',
    behavior: 'Giant tube worms, blind crabs, and heat-loving bacteria exist here without sunlight.',
    outcome: 'The whale observes this alien world briefly before beginning its long ascent to breathe.',
  },
];

interface EncounterScenarioProps {
  currentDepth: number;
}

export default function EncounterScenarios({ currentDepth }: EncounterScenarioProps) {
  const [activeEncounter, setActiveEncounter] = useState<Encounter | null>(null);
  const [seenEncounters, setSeenEncounters] = useState<Set<string>>(new Set());
  const [isExpanded, setIsExpanded] = useState(false);
  const lastTriggerDepth = useState<number | null>(null)[0];

  // Check for encounters based on depth
  const checkForEncounter = useCallback(() => {
    // Only trigger occasionally
    if (Math.random() > 0.02) return; // 2% chance per check

    // Find applicable encounters for current depth
    const applicable = encounters.filter(
      e => currentDepth >= e.depth[0] && currentDepth <= e.depth[1]
    );

    if (applicable.length === 0) return;

    // Weight by rarity (rarer = less likely)
    const weights = {
      common: 50,
      uncommon: 30,
      rare: 15,
      legendary: 5,
    };

    const weighted = applicable.flatMap(e =>
      Array(weights[e.rarity]).fill(e)
    );

    const chosen = weighted[Math.floor(Math.random() * weighted.length)];

    // Don't repeat the same encounter immediately
    if (activeEncounter?.id === chosen.id) return;

    setActiveEncounter(chosen);
    setSeenEncounters(prev => new Set([...prev, chosen.id]));
  }, [currentDepth, activeEncounter]);

  // Check for encounters when depth changes significantly
  useEffect(() => {
    if (currentDepth < 50) return;

    const depthChange = Math.abs(currentDepth - (lastTriggerDepth || 0));
    if (depthChange > 100) {
      checkForEncounter();
    }
  }, [currentDepth, lastTriggerDepth, checkForEncounter]);

  // Auto-dismiss after 10 seconds
  useEffect(() => {
    if (activeEncounter) {
      const timeout = setTimeout(() => {
        setActiveEncounter(null);
      }, 15000);
      return () => clearTimeout(timeout);
    }
  }, [activeEncounter]);

  const getRarityColor = (rarity: Encounter['rarity']) => {
    switch (rarity) {
      case 'common': return 'text-gray-300';
      case 'uncommon': return 'text-green-400';
      case 'rare': return 'text-blue-400';
      case 'legendary': return 'text-yellow-400';
    }
  };

  const getRarityBorder = (rarity: Encounter['rarity']) => {
    switch (rarity) {
      case 'common': return 'border-gray-500';
      case 'uncommon': return 'border-green-500';
      case 'rare': return 'border-blue-500';
      case 'legendary': return 'border-yellow-500 shadow-lg shadow-yellow-500/20';
    }
  };

  if (!activeEncounter) return null;

  return (
    <div
      className={`absolute left-1/2 -translate-x-1/2 top-32 z-20 transition-all duration-500 pointer-events-auto ${
        isExpanded ? 'w-full max-w-lg' : 'w-72'
      }`}
    >
      <div
        className={`terminal-panel rounded-lg overflow-hidden border-2 ${getRarityBorder(activeEncounter.rarity)} animate-fade-in`}
      >
        {/* Header */}
        <div className="p-3 bg-[#0A0F1E]/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl animate-bounce">{activeEncounter.creatureEmoji}</span>
            <div>
              <div className={`text-xs uppercase ${getRarityColor(activeEncounter.rarity)}`}>
                {activeEncounter.rarity} Encounter
              </div>
              <h4 className="font-bold text-[#00FFFF] text-sm">{activeEncounter.title}</h4>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-gray-300 hover:text-white p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d={isExpanded ? "M20 12H4" : "M12 4v16m8-8H4"} />
              </svg>
            </button>
            <button
              onClick={() => setActiveEncounter(null)}
              className="text-gray-300 hover:text-white p-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-3">
          <p className="text-sm text-gray-300">{activeEncounter.description}</p>

          {isExpanded && (
            <div className="mt-3 space-y-3 animate-fade-in">
              <div>
                <div className="text-xs text-[#00FFFF] mb-1">Creature: {activeEncounter.creature}</div>
                <div className="text-xs text-gray-500">
                  Typical depth: {activeEncounter.depth[0]}-{activeEncounter.depth[1]}m
                </div>
              </div>

              <div className="p-2 bg-[#00FFFF]/5 rounded border border-[#00FFFF]/20">
                <div className="text-xs text-[#00FFFF] mb-1">Behavior</div>
                <p className="text-xs text-gray-300">{activeEncounter.behavior}</p>
              </div>

              <div className="p-2 bg-green-500/5 rounded border border-green-500/20">
                <div className="text-xs text-green-400 mb-1">Outcome</div>
                <p className="text-xs text-gray-300">{activeEncounter.outcome}</p>
              </div>
            </div>
          )}
        </div>

        {/* Progress Bar (auto-dismiss) */}
        <div className="h-1 bg-gray-800">
          <div
            className={`h-full ${
              activeEncounter.rarity === 'legendary' ? 'bg-yellow-400' :
              activeEncounter.rarity === 'rare' ? 'bg-blue-400' :
              activeEncounter.rarity === 'uncommon' ? 'bg-green-400' : 'bg-gray-400'
            }`}
            style={{
              animation: 'shrink 15s linear forwards',
            }}
          />
        </div>
      </div>

      {/* Encounter Log Badge */}
      <div className="absolute -bottom-8 right-0 text-xs text-gray-500">
        {seenEncounters.size} / {encounters.length} encounters discovered
      </div>

      <style jsx>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
}

// Export encounters for use in other components
export { encounters };
export type { Encounter };
