// Achievement System Types and Data

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'exploration' | 'learning' | 'interaction' | 'mastery' | 'secret';
  points: number;
  condition: string; // Description of how to unlock
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
}

export interface UserProgress {
  unlockedAchievements: string[];
  sectionsVisited: string[];
  factsDiscovered: number;
  questionsAsked: number;
  echolocationHighScore: number;
  diveDepthReached: number;
  timeSpentSeconds: number;
  interactionsCount: number;
  easterEggsFound: string[];
  lastVisit: string;
  totalVisits: number;
}

export const achievements: Achievement[] = [
  // Exploration Achievements
  {
    id: 'first_dive',
    title: 'First Descent',
    description: 'Scroll through the dive simulation for the first time',
    icon: '🌊',
    category: 'exploration',
    points: 10,
    condition: 'diveDepthReached >= 100',
    rarity: 'common',
  },
  {
    id: 'twilight_zone',
    title: 'Twilight Explorer',
    description: 'Reach the twilight zone (200m+)',
    icon: '🌅',
    category: 'exploration',
    points: 25,
    condition: 'diveDepthReached >= 200',
    rarity: 'common',
  },
  {
    id: 'midnight_zone',
    title: 'Midnight Diver',
    description: 'Descend to the midnight zone (1000m+)',
    icon: '🌑',
    category: 'exploration',
    points: 50,
    condition: 'diveDepthReached >= 1000',
    rarity: 'uncommon',
  },
  {
    id: 'abyssal_explorer',
    title: 'Abyssal Explorer',
    description: 'Reach the maximum diving depth (3000m)',
    icon: '👑',
    category: 'exploration',
    points: 100,
    condition: 'diveDepthReached >= 3000',
    rarity: 'rare',
  },
  {
    id: 'full_tour',
    title: 'Complete Tour',
    description: 'Visit all sections of Leviathan Terminal',
    icon: '🗺️',
    category: 'exploration',
    points: 75,
    condition: 'sectionsVisited.length >= 6',
    rarity: 'uncommon',
  },

  // Learning Achievements
  {
    id: 'curious_mind',
    title: 'Curious Mind',
    description: 'Discover 10 whale facts',
    icon: '🧠',
    category: 'learning',
    points: 20,
    condition: 'factsDiscovered >= 10',
    rarity: 'common',
  },
  {
    id: 'whale_scholar',
    title: 'Whale Scholar',
    description: 'Discover 25 whale facts',
    icon: '📚',
    category: 'learning',
    points: 50,
    condition: 'factsDiscovered >= 25',
    rarity: 'uncommon',
  },
  {
    id: 'cetacean_expert',
    title: 'Cetacean Expert',
    description: 'Discover all 40 whale facts',
    icon: '🎓',
    category: 'learning',
    points: 150,
    condition: 'factsDiscovered >= 40',
    rarity: 'rare',
  },

  // Interaction Achievements
  {
    id: 'first_question',
    title: 'First Contact',
    description: 'Ask the whale your first question',
    icon: '💬',
    category: 'interaction',
    points: 10,
    condition: 'questionsAsked >= 1',
    rarity: 'common',
  },
  {
    id: 'deep_conversation',
    title: 'Deep Conversation',
    description: 'Ask the whale 10 questions',
    icon: '🗣️',
    category: 'interaction',
    points: 30,
    condition: 'questionsAsked >= 10',
    rarity: 'uncommon',
  },
  {
    id: 'whale_whisperer',
    title: 'Whale Whisperer',
    description: 'Ask the whale 25 questions',
    icon: '🐋',
    category: 'interaction',
    points: 75,
    condition: 'questionsAsked >= 25',
    rarity: 'rare',
  },

  // Mastery Achievements
  {
    id: 'sonar_novice',
    title: 'Sonar Novice',
    description: 'Score 100+ in the echolocation game',
    icon: '📡',
    category: 'mastery',
    points: 25,
    condition: 'echolocationHighScore >= 100',
    rarity: 'common',
  },
  {
    id: 'sonar_hunter',
    title: 'Sonar Hunter',
    description: 'Score 300+ in the echolocation game',
    icon: '🎯',
    category: 'mastery',
    points: 75,
    condition: 'echolocationHighScore >= 300',
    rarity: 'uncommon',
  },
  {
    id: 'master_echolocator',
    title: 'Master Echolocator',
    description: 'Score 500+ in the echolocation game',
    icon: '🏆',
    category: 'mastery',
    points: 150,
    condition: 'echolocationHighScore >= 500',
    rarity: 'rare',
  },

  // Secret/Easter Egg Achievements
  {
    id: 'night_owl',
    title: 'Night Owl',
    description: 'Visit Leviathan Terminal after midnight',
    icon: '🦉',
    category: 'secret',
    points: 50,
    condition: 'Visited between 12AM-5AM',
    rarity: 'uncommon',
  },
  {
    id: 'konami_whale',
    title: 'Konami Whale',
    description: 'Enter the secret code',
    icon: '🎮',
    category: 'secret',
    points: 100,
    condition: 'Found the Konami code easter egg',
    rarity: 'rare',
  },
  {
    id: 'dedicated_researcher',
    title: 'Dedicated Researcher',
    description: 'Spend 10 minutes exploring',
    icon: '⏰',
    category: 'secret',
    points: 40,
    condition: 'timeSpentSeconds >= 600',
    rarity: 'uncommon',
  },
  {
    id: 'return_visitor',
    title: 'Return Visitor',
    description: 'Come back to Leviathan Terminal',
    icon: '🔄',
    category: 'secret',
    points: 25,
    condition: 'totalVisits >= 2',
    rarity: 'common',
  },
  {
    id: 'loyal_explorer',
    title: 'Loyal Explorer',
    description: 'Visit Leviathan Terminal 5 times',
    icon: '❤️',
    category: 'secret',
    points: 100,
    condition: 'totalVisits >= 5',
    rarity: 'rare',
  },
  {
    id: 'click_master',
    title: 'Click Master',
    description: 'Make 100 interactions with the site',
    icon: '👆',
    category: 'secret',
    points: 50,
    condition: 'interactionsCount >= 100',
    rarity: 'uncommon',
  },
  {
    id: 'moby_dick',
    title: 'Call Me Ishmael',
    description: 'Find the Moby Dick reference',
    icon: '📖',
    category: 'secret',
    points: 75,
    condition: 'Found the literary easter egg',
    rarity: 'rare',
  },
  {
    id: 'whale_song',
    title: 'Whale Song',
    description: 'Listen to the ocean sounds for 60 seconds',
    icon: '🎵',
    category: 'secret',
    points: 30,
    condition: 'Listened to ambient sounds',
    rarity: 'uncommon',
  },
  {
    id: 'completionist',
    title: 'Leviathan Master',
    description: 'Unlock all other achievements',
    icon: '👑',
    category: 'mastery',
    points: 500,
    condition: 'Unlock all achievements',
    rarity: 'legendary',
  },
];

export const initialProgress: UserProgress = {
  unlockedAchievements: [],
  sectionsVisited: [],
  factsDiscovered: 0,
  questionsAsked: 0,
  echolocationHighScore: 0,
  diveDepthReached: 0,
  timeSpentSeconds: 0,
  interactionsCount: 0,
  easterEggsFound: [],
  lastVisit: '',
  totalVisits: 0,
};

export const rarityColors: Record<Achievement['rarity'], string> = {
  common: 'border-gray-500 bg-gray-500/10',
  uncommon: 'border-green-500 bg-green-500/10',
  rare: 'border-blue-500 bg-blue-500/10',
  legendary: 'border-yellow-500 bg-yellow-500/10',
};

export const rarityGlow: Record<Achievement['rarity'], string> = {
  common: '',
  uncommon: 'shadow-green-500/20',
  rare: 'shadow-blue-500/20',
  legendary: 'shadow-yellow-500/30 shadow-lg',
};

export const categoryIcons: Record<Achievement['category'], string> = {
  exploration: '🧭',
  learning: '📖',
  interaction: '💬',
  mastery: '⭐',
  secret: '🔮',
};

export function calculateTotalPoints(unlockedIds: string[]): number {
  return achievements
    .filter(a => unlockedIds.includes(a.id))
    .reduce((sum, a) => sum + a.points, 0);
}

export function getResearcherRank(points: number): { title: string; icon: string; nextRank?: { title: string; pointsNeeded: number } } {
  const ranks = [
    { min: 0, title: 'Curious Observer', icon: '👀' },
    { min: 50, title: 'Novice Researcher', icon: '🔬' },
    { min: 150, title: 'Marine Biologist', icon: '🧪' },
    { min: 300, title: 'Cetacean Specialist', icon: '🎓' },
    { min: 500, title: 'Whale Expert', icon: '🐋' },
    { min: 800, title: 'Ocean Sage', icon: '🌊' },
    { min: 1200, title: 'Leviathan Master', icon: '👑' },
  ];

  for (let i = ranks.length - 1; i >= 0; i--) {
    if (points >= ranks[i].min) {
      const nextRank = ranks[i + 1];
      return {
        title: ranks[i].title,
        icon: ranks[i].icon,
        nextRank: nextRank ? { title: nextRank.title, pointsNeeded: nextRank.min } : undefined,
      };
    }
  }

  return { title: ranks[0].title, icon: ranks[0].icon, nextRank: { title: ranks[1].title, pointsNeeded: ranks[1].min } };
}
