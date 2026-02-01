# Advanced AI Conversational System for Leviathan Terminal

## Executive Summary

This document outlines an advanced AI conversation system that transforms the existing Terminal Query interface into a comprehensive, adaptive educational experience. The system introduces quiz modes, story narratives, emotional responses, persistent memory, and gamification features that create a personalized learning journey for each user.

---

## 1. ENHANCED CONVERSATION SYSTEM

### 1.1 Quiz/Challenge Mode

The whale can initiate quizzes based on conversation context and user knowledge level.

**Design:**
```typescript
interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  points: number;
}

interface QuizSession {
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  streak: number;
  hintsUsed: number;
}
```

**Quiz Categories:**
- **Depth Challenge**: Questions about diving physiology
- **Sound Safari**: Echolocation and communication
- **Family Ties**: Social structure and behavior
- **Ocean Guardian**: Conservation and threats

**Trigger Patterns:**
- After 5+ messages on a topic: "You seem quite knowledgeable! Want to test what you've learned?"
- User types "quiz" or "test me"
- Daily challenge prompt on return visits

### 1.2 Story Mode - Whale Adventures

**Design:**
```typescript
interface StoryChapter {
  id: string;
  title: string;
  narrative: string[];
  choices: StoryChoice[];
  facts_revealed: string[];
  unlocks_achievement?: string;
}

interface StoryChoice {
  text: string;
  next_chapter: string;
  consequence: string;
}

const storyArcs = {
  'deep_hunt': 'A day hunting giant squid in the abyss',
  'calf_protection': 'Protecting the pod from orca attack',
  'migration_journey': 'The annual journey across the Pacific',
  'first_dive': 'A young whale learns to dive',
  'whale_fall': 'The circle of life in the deep ocean',
};
```

**Sample Story Opening:**
> "Let me tell you about the time I descended 2000 meters into the midnight zone... The water grew cold and dark. My echolocation painted a picture of what lay below - something was moving down there. A giant squid, perhaps 12 meters long, was waiting..."

### 1.3 Emotional Response System

**Design:**
```typescript
interface EmotionalState {
  current: 'curious' | 'excited' | 'contemplative' | 'playful' | 'wise' | 'concerned';
  intensity: number; // 0-1
  triggers: string[];
}

const emotionalTransitions: Record<string, EmotionalState> = {
  conservation_topics: { current: 'concerned', intensity: 0.8, triggers: ['whaling', 'pollution', 'climate'] },
  family_topics: { current: 'playful', intensity: 0.7, triggers: ['calf', 'baby', 'mother'] },
  deep_knowledge: { current: 'wise', intensity: 0.9, triggers: ['ancient', 'evolution', 'millions of years'] },
  user_curiosity: { current: 'excited', intensity: 0.8, triggers: ['?', 'how', 'why', 'tell me more'] },
};
```

**Emotional Response Examples:**
- **Excited**: "*clicks rapidly* Oh! That's one of my favorite topics!"
- **Concerned**: "*long, low vocalization* This troubles the deep waters..."
- **Playful**: "*breaches joyfully* You remind me of the curious dolphins!"
- **Wise**: "*ancient song echoes* The ocean remembers all things..."

### 1.4 Whale Memory System (localStorage)

**Design:**
```typescript
interface WhaleMemory {
  userId: string;
  firstVisit: string;
  lastVisit: string;
  visitCount: number;

  // Conversation history
  favoriteTopics: string[];
  questionsAsked: string[];
  factsShared: string[];

  // Relationship metrics
  relationshipLevel: number; // 0-100
  personalityPreference: 'playful' | 'wise' | 'mysterious';

  // Quiz performance
  quizHistory: QuizResult[];
  knowledgeProfile: Record<string, number>;

  // Story progress
  storiesCompleted: string[];
  currentStoryProgress?: StoryProgress;

  // Personal details shared
  userName?: string;
  interests?: string[];
}

const MEMORY_KEY = 'leviathan-whale-memory';
```

**Memory-Aware Responses:**
- First visit: "Welcome, curious surface dweller! I am Physeter, voice of the deep."
- Return visit: "Ah, you've returned! I remember you asked about echolocation last time..."
- Regular visitor: "My friend! It's been 3 days. The currents have been calm."

---

## 2. ADAPTIVE LEARNING SYSTEM

### 2.1 Knowledge Assessment & Difficulty Adaptation

**Design:**
```typescript
interface KnowledgeProfile {
  topics: Record<string, TopicKnowledge>;
  overallLevel: 'novice' | 'intermediate' | 'expert';
  learningStyle: 'visual' | 'analytical' | 'storytelling';
}

interface TopicKnowledge {
  topic: string;
  exposureCount: number;
  quizScore: number;
  lastAccessed: Date;
  masteryLevel: number; // 0-100
}

function assessKnowledge(memory: WhaleMemory): KnowledgeProfile {
  // Analyze conversation history for topic depth
  // Consider quiz performance
  // Evaluate question sophistication
  // Return calibrated difficulty level
}

function adaptResponse(topic: string, knowledge: KnowledgeProfile): string {
  const mastery = knowledge.topics[topic]?.masteryLevel || 0;

  if (mastery < 30) {
    // Beginner: Simple explanations, analogies
    return getBeginner Response(topic);
  } else if (mastery < 70) {
    // Intermediate: More detail, connections
    return getIntermediateResponse(topic);
  } else {
    // Expert: Research references, nuances
    return getAdvancedResponse(topic);
  }
}
```

### 2.2 Spaced Repetition System

**Design:**
```typescript
interface SpacedRepetitionItem {
  factId: string;
  topic: string;
  easeFactor: number; // 2.5 default
  interval: number; // days
  repetitions: number;
  nextReview: Date;
  lastScore: number; // 0-5
}

function calculateNextReview(item: SpacedRepetitionItem, score: number): SpacedRepetitionItem {
  // SM-2 algorithm implementation
  if (score < 3) {
    // Reset on failure
    return { ...item, repetitions: 0, interval: 1 };
  }

  const newEase = item.easeFactor + (0.1 - (5 - score) * (0.08 + (5 - score) * 0.02));
  const newInterval = item.repetitions === 0 ? 1
    : item.repetitions === 1 ? 6
    : Math.round(item.interval * newEase);

  return {
    ...item,
    easeFactor: Math.max(1.3, newEase),
    interval: newInterval,
    repetitions: item.repetitions + 1,
    nextReview: addDays(new Date(), newInterval),
    lastScore: score,
  };
}

// Whale naturally reviews facts in conversation
function getReviewableTopics(items: SpacedRepetitionItem[]): string[] {
  return items
    .filter(item => new Date(item.nextReview) <= new Date())
    .sort((a, b) => a.nextReview.getTime() - b.nextReview.getTime())
    .slice(0, 3)
    .map(item => item.topic);
}
```

**Natural Review Integration:**
> "Speaking of diving... do you remember what allows me to stay underwater for so long? *curious clicking* I mentioned this before..."

### 2.3 Knowledge Assessment Flow

```typescript
interface AssessmentQuestion {
  topic: string;
  question: string;
  type: 'open' | 'multiple_choice' | 'true_false';
  evaluationCriteria: string[];
}

const assessmentFlow = {
  initial: [
    { topic: 'general', question: "What do you already know about sperm whales?", type: 'open' },
  ],
  followUp: [
    { topic: 'anatomy', question: "Can you guess how big my brain is?", type: 'open' },
    { topic: 'diving', question: "How deep do you think I can dive?", type: 'open' },
  ],
  calibration: (response: string) => {
    // Analyze response for knowledge indicators
    // Adjust difficulty accordingly
  }
};
```

---

## 3. INTERACTIVE ELEMENTS

### 3.1 Click-to-Explore AI Prompts

**Design:**
```typescript
interface ExplorePrompt {
  id: string;
  trigger: string; // conversation keyword
  targetSection: string; // page section to scroll to
  message: string;
  icon: string;
}

const explorePrompts: ExplorePrompt[] = [
  {
    id: 'explore_3d',
    trigger: 'anatomy|body|head|spermaceti',
    targetSection: '#viewer',
    message: "Want to explore my anatomy in 3D? Click here to see the interactive model!",
    icon: '🦴'
  },
  {
    id: 'try_echolocation',
    trigger: 'echolocation|click|sound|sonar',
    targetSection: '#echolocation-game',
    message: "Try hunting like me! Click to play the echolocation simulator.",
    icon: '📡'
  },
  {
    id: 'experience_dive',
    trigger: 'dive|deep|pressure|depth',
    targetSection: '#dive',
    message: "Experience a deep dive yourself! Scroll down to the dive simulation.",
    icon: '🌊'
  },
];

// Renders as clickable buttons in chat
function renderExplorePrompt(prompt: ExplorePrompt): JSX.Element {
  return (
    <button
      onClick={() => scrollToSection(prompt.targetSection)}
      className="explore-prompt-button"
    >
      <span>{prompt.icon}</span>
      <span>{prompt.message}</span>
    </button>
  );
}
```

### 3.2 AI-Guided 3D Model Tour

**Design:**
```typescript
interface ModelTourStep {
  hotspot: string;
  narration: string;
  cameraPosition: { x: number; y: number; z: number };
  duration: number;
  interaction?: string;
}

const anatomyTour: ModelTourStep[] = [
  {
    hotspot: 'head',
    narration: "Let's start with my most distinctive feature - my massive head. It makes up one-third of my body!",
    cameraPosition: { x: 8, y: 2, z: 8 },
    duration: 5000,
    interaction: "Click the glowing orb to learn more about the spermaceti organ."
  },
  {
    hotspot: 'blowhole',
    narration: "Notice how my blowhole is offset to the left? That's unique among whales!",
    cameraPosition: { x: 5, y: 4, z: 4 },
    duration: 4000,
  },
  // ... more steps
];

interface TourController {
  startTour: (tourId: string) => void;
  pauseTour: () => void;
  nextStep: () => void;
  skipToStep: (stepIndex: number) => void;
}

// Integration with TerminalQuery
function handleTourRequest(message: string): void {
  if (message.includes('show me') || message.includes('guide me')) {
    emitEvent('startModelTour', { tourId: 'anatomy' });
    addMessage({
      type: 'whale',
      content: "Follow me! I'll guide you through my anatomy. Watch the 3D model above...",
    });
  }
}
```

### 3.3 Voice Interaction Capability (Future)

**Design Specification:**
```typescript
interface VoiceInteraction {
  enabled: boolean;
  language: string;
  voiceId: string; // For TTS

  // Speech Recognition
  recognition: {
    continuous: boolean;
    interimResults: boolean;
    wakeWord?: string; // e.g., "Hey Physeter"
  };

  // Text-to-Speech
  synthesis: {
    rate: number;
    pitch: number;
    volume: number;
    voice: 'deep_oceanic' | 'wise_ancient' | 'playful_cetacean';
  };
}

// Whale-specific voice characteristics
const whaleVoiceConfig = {
  pitch: 0.8, // Lower, more resonant
  rate: 0.9, // Slightly slower, thoughtful
  includeClicks: true, // Add click sounds
  underwaterReverb: true, // Audio effect
};

// Future implementation hooks
interface VoiceAPI {
  startListening: () => Promise<void>;
  stopListening: () => void;
  speak: (text: string, emotion?: EmotionalState) => Promise<void>;
  onTranscript: (callback: (text: string) => void) => void;
}
```

---

## 4. GAMIFICATION AI

### 4.1 Daily Challenges

**Design:**
```typescript
interface DailyChallenge {
  id: string;
  date: string;
  type: 'quiz' | 'exploration' | 'conversation' | 'game';
  title: string;
  description: string;
  requirement: ChallengeRequirement;
  reward: ChallengeReward;
  expiresAt: Date;
}

interface ChallengeRequirement {
  action: string;
  target: number;
  current: number;
}

interface ChallengeReward {
  points: number;
  achievement?: string;
  specialTitle?: string;
}

const dailyChallengeTypes: DailyChallenge[] = [
  {
    id: 'deep_diver',
    type: 'exploration',
    title: 'Deep Diver',
    description: 'Reach 2000m in the dive simulation',
    requirement: { action: 'dive_depth', target: 2000, current: 0 },
    reward: { points: 50 },
  },
  {
    id: 'curious_questioner',
    type: 'conversation',
    title: 'Curious Questioner',
    description: 'Ask the whale 5 questions today',
    requirement: { action: 'questions_asked', target: 5, current: 0 },
    reward: { points: 30 },
  },
  {
    id: 'sonar_master',
    type: 'game',
    title: 'Sonar Master',
    description: 'Score 300+ in the echolocation game',
    requirement: { action: 'echolocation_score', target: 300, current: 0 },
    reward: { points: 75, achievement: 'daily_hunter' },
  },
  {
    id: 'fact_finder',
    type: 'exploration',
    title: 'Fact Finder',
    description: 'Discover 10 new whale facts',
    requirement: { action: 'facts_discovered', target: 10, current: 0 },
    reward: { points: 40 },
  },
];

function generateDailyChallenge(): DailyChallenge {
  const today = new Date().toISOString().split('T')[0];
  const seed = hashString(today);
  const challenge = dailyChallengeTypes[seed % dailyChallengeTypes.length];

  return {
    ...challenge,
    date: today,
    expiresAt: endOfDay(new Date()),
  };
}
```

**Whale Daily Challenge Prompt:**
> "*surfaces with excitement* A new day brings a new challenge! Today's mission: Discover 10 whale facts. I'll even help you find them! Ready to dive in?"

### 4.2 Evolving Personality Traits

**Design:**
```typescript
interface WhalePersonality {
  traits: PersonalityTrait[];
  relationshipLevel: number;
  trustScore: number;
  sharedExperiences: string[];
}

interface PersonalityTrait {
  name: string;
  level: number; // 0-100
  unlockThreshold: number;
  description: string;
  behaviorModifiers: BehaviorModifier[];
}

const personalityEvolution: PersonalityTrait[] = [
  {
    name: 'Storyteller',
    level: 0,
    unlockThreshold: 50, // relationship level
    description: 'The whale begins sharing personal adventure stories',
    behaviorModifiers: [
      { type: 'response_style', value: 'narrative' },
      { type: 'unlock_stories', value: true },
    ],
  },
  {
    name: 'Mentor',
    level: 0,
    unlockThreshold: 75,
    description: 'The whale takes a teaching role, offering guidance',
    behaviorModifiers: [
      { type: 'proactive_teaching', value: true },
      { type: 'quiz_hints', value: true },
    ],
  },
  {
    name: 'Friend',
    level: 0,
    unlockThreshold: 100,
    description: 'The whale remembers your name and personal details',
    behaviorModifiers: [
      { type: 'use_name', value: true },
      { type: 'personal_greetings', value: true },
      { type: 'birthday_recognition', value: true },
    ],
  },
];

function evolvePersonality(memory: WhaleMemory, action: string): WhalePersonality {
  // Relationship grows with positive interactions
  const relationshipGrowth = {
    'question_asked': 1,
    'quiz_completed': 3,
    'story_finished': 5,
    'return_visit': 2,
    'achievement_unlocked': 4,
  };

  // Update relationship level
  const growth = relationshipGrowth[action] || 0;
  memory.relationshipLevel = Math.min(100, memory.relationshipLevel + growth);

  // Check trait unlocks
  return checkTraitUnlocks(memory);
}
```

### 4.3 Achievement Hints System

**Design:**
```typescript
interface AchievementHint {
  achievementId: string;
  hints: string[];
  progressiveReveal: boolean;
  triggerCondition: string;
}

const achievementHints: AchievementHint[] = [
  {
    achievementId: 'abyssal_explorer',
    hints: [
      "The deepest parts of the ocean hold secrets...",
      "Have you tried the dive simulation? I can go very, very deep...",
      "Keep scrolling in the dive section. 3000 meters is quite a journey!",
    ],
    progressiveReveal: true,
    triggerCondition: 'diveDepthReached > 1000 && diveDepthReached < 3000',
  },
  {
    achievementId: 'master_echolocator',
    hints: [
      "*clicking intensifies* I sense you have potential as a hunter...",
      "500 points in the echolocation game? Only the best can achieve that.",
      "Tip: Click near multiple targets at once. Efficiency is key!",
    ],
    progressiveReveal: true,
    triggerCondition: 'echolocationHighScore > 200 && echolocationHighScore < 500',
  },
  {
    achievementId: 'konami_whale',
    hints: [
      "Old games taught valuable lessons... up, up, down, down...",
      "The ancient code still works in the depths...",
    ],
    progressiveReveal: false,
    triggerCondition: 'random && visitCount > 3',
  },
];

function getContextualHint(progress: UserProgress): string | null {
  for (const hint of achievementHints) {
    if (evaluateCondition(hint.triggerCondition, progress)) {
      if (!progress.unlockedAchievements.includes(hint.achievementId)) {
        const hintIndex = hint.progressiveReveal
          ? calculateProgressIndex(progress, hint.achievementId)
          : Math.floor(Math.random() * hint.hints.length);
        return hint.hints[Math.min(hintIndex, hint.hints.length - 1)];
      }
    }
  }
  return null;
}
```

---

## 5. WORKING CODE IMPLEMENTATIONS

### 5.1 Feature 1: Enhanced Quiz Mode with Whale Memory

This is a complete, working implementation that can be integrated into the existing `TerminalQuery.tsx`:

```typescript
// File: app/lib/whaleQuiz.ts
// Complete Quiz System Implementation

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  points: number;
  hint?: string;
}

export interface QuizSession {
  id: string;
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  streak: number;
  maxStreak: number;
  hintsUsed: number;
  startedAt: Date;
  completedAt?: Date;
  answers: { questionId: string; selectedIndex: number; correct: boolean }[];
}

export interface WhaleMemory {
  visitorId: string;
  firstVisit: string;
  lastVisit: string;
  visitCount: number;
  userName?: string;
  relationshipLevel: number;
  favoriteTopics: string[];
  quizHistory: {
    totalQuizzes: number;
    totalScore: number;
    topicScores: Record<string, { attempts: number; correct: number }>;
  };
  conversationTopics: string[];
  factsLearned: string[];
  personalityMode: 'playful' | 'wise' | 'mysterious';
}

const MEMORY_KEY = 'leviathan-whale-memory';

// Quiz Question Bank
export const quizQuestions: QuizQuestion[] = [
  // Beginner Questions
  {
    id: 'q1',
    topic: 'anatomy',
    question: "What fraction of a sperm whale's body is its head?",
    options: ["1/4 (one quarter)", "1/3 (one third)", "1/2 (half)", "2/3 (two thirds)"],
    correctIndex: 1,
    explanation: "My head makes up about one-third of my total body length - it's my most distinctive feature!",
    difficulty: 'beginner',
    points: 10,
    hint: "Think about what makes us look so unique compared to other whales..."
  },
  {
    id: 'q2',
    topic: 'diving',
    question: "How deep can sperm whales dive?",
    options: ["500 meters", "1,000 meters", "Over 2,000 meters", "5,000 meters"],
    correctIndex: 2,
    explanation: "We can dive to depths exceeding 2,000 meters - that's over 1.2 miles down into the abyss!",
    difficulty: 'beginner',
    points: 10,
  },
  {
    id: 'q3',
    topic: 'echolocation',
    question: "How loud can a sperm whale's echolocation click be?",
    options: ["100 decibels", "150 decibels", "200 decibels", "236 decibels"],
    correctIndex: 3,
    explanation: "Our clicks can reach 236 decibels - louder than a jet engine! It's the loudest sound produced by any animal.",
    difficulty: 'beginner',
    points: 10,
  },
  {
    id: 'q4',
    topic: 'food',
    question: "What is the primary prey of sperm whales?",
    options: ["Fish", "Krill", "Squid", "Seals"],
    correctIndex: 2,
    explanation: "We primarily hunt squid, including the legendary giant squid! The scars on my skin tell stories of those battles.",
    difficulty: 'beginner',
    points: 10,
  },

  // Intermediate Questions
  {
    id: 'q5',
    topic: 'anatomy',
    question: "What is the spermaceti organ primarily used for?",
    options: ["Digestion", "Buoyancy control and echolocation", "Breathing", "Temperature regulation"],
    correctIndex: 1,
    explanation: "The spermaceti organ helps us control buoyancy during dives and focuses our echolocation clicks like an acoustic lens!",
    difficulty: 'intermediate',
    points: 20,
  },
  {
    id: 'q6',
    topic: 'diving',
    question: "What happens to a sperm whale's heart rate during deep dives?",
    options: ["Increases to 100+ bpm", "Stays the same", "Drops to 4-10 bpm", "Stops completely"],
    correctIndex: 2,
    explanation: "Our heart rate drops from about 60 beats per minute to just 4-10 during deep dives. It's called bradycardia - helps conserve oxygen!",
    difficulty: 'intermediate',
    points: 20,
  },
  {
    id: 'q7',
    topic: 'social',
    question: "How do sperm whale families protect their calves from predators?",
    options: ["They hide in kelp forests", "They form a protective circle called the 'marguerite formation'", "They swim to shallow water", "They fight individually"],
    correctIndex: 1,
    explanation: "We form a protective circle with our heads facing outward, called the 'marguerite formation'. Calves stay safe in the center!",
    difficulty: 'intermediate',
    points: 20,
  },
  {
    id: 'q8',
    topic: 'communication',
    question: "What is a sperm whale 'coda'?",
    options: ["A type of fin", "A distinctive click pattern used for identification", "A hunting technique", "A sleeping position"],
    correctIndex: 1,
    explanation: "Codas are our distinctive click patterns - like dialects! Different families have different codas, and each whale has a personal 'name' coda.",
    difficulty: 'intermediate',
    points: 20,
  },

  // Advanced Questions
  {
    id: 'q9',
    topic: 'anatomy',
    question: "How much does a sperm whale's brain weigh?",
    options: ["About 4 kg", "About 6 kg", "About 9 kg", "About 15 kg"],
    correctIndex: 2,
    explanation: "My brain weighs about 9 kilograms - the largest of any animal that has ever lived on Earth!",
    difficulty: 'advanced',
    points: 30,
  },
  {
    id: 'q10',
    topic: 'conservation',
    question: "Approximately how much CO2 equivalent does a single sperm whale sequester over its lifetime?",
    options: ["1,000 tons", "10,000 tons", "40,000 tons", "100,000 tons"],
    correctIndex: 2,
    explanation: "Through the 'whale pump' effect - our feces fertilizing phytoplankton - we help capture about 40,000 tons of CO2 equivalent over our lifetime!",
    difficulty: 'advanced',
    points: 30,
  },
  {
    id: 'q11',
    topic: 'diving',
    question: "How long can sperm whales hold their breath?",
    options: ["30 minutes", "1 hour", "Up to 2 hours", "4 hours"],
    correctIndex: 2,
    explanation: "We can hold our breath for up to 2 hours, though typical hunting dives last 35-45 minutes. Our muscles store 10x more oxygen than humans!",
    difficulty: 'advanced',
    points: 30,
  },
  {
    id: 'q12',
    topic: 'social',
    question: "How long can sperm whale nursing last?",
    options: ["1-2 years", "3-5 years", "Up to 13 years", "Until the calf can hunt"],
    correctIndex: 2,
    explanation: "Nursing can last up to 13 years - one of the longest in the animal kingdom! We invest heavily in each calf's development.",
    difficulty: 'advanced',
    points: 30,
  },
];

// Memory Management Functions
export function loadWhaleMemory(): WhaleMemory {
  if (typeof window === 'undefined') {
    return createDefaultMemory();
  }

  const saved = localStorage.getItem(MEMORY_KEY);
  if (saved) {
    try {
      const memory = JSON.parse(saved) as WhaleMemory;
      return {
        ...memory,
        lastVisit: new Date().toISOString(),
        visitCount: memory.visitCount + 1,
      };
    } catch {
      return createDefaultMemory();
    }
  }
  return createDefaultMemory();
}

export function saveWhaleMemory(memory: WhaleMemory): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
}

function createDefaultMemory(): WhaleMemory {
  return {
    visitorId: generateVisitorId(),
    firstVisit: new Date().toISOString(),
    lastVisit: new Date().toISOString(),
    visitCount: 1,
    relationshipLevel: 0,
    favoriteTopics: [],
    quizHistory: {
      totalQuizzes: 0,
      totalScore: 0,
      topicScores: {},
    },
    conversationTopics: [],
    factsLearned: [],
    personalityMode: 'playful',
  };
}

function generateVisitorId(): string {
  return 'visitor_' + Math.random().toString(36).substring(2, 15);
}

// Quiz Session Management
export function createQuizSession(
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'mixed',
  memory: WhaleMemory,
  questionCount: number = 5
): QuizSession {
  let availableQuestions: QuizQuestion[];

  if (difficulty === 'mixed') {
    // Adaptive difficulty based on user's knowledge
    availableQuestions = selectAdaptiveQuestions(memory, questionCount);
  } else {
    availableQuestions = quizQuestions.filter(q => q.difficulty === difficulty);
  }

  // Shuffle and select questions
  const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));

  return {
    id: `quiz_${Date.now()}`,
    questions: selected,
    currentIndex: 0,
    score: 0,
    streak: 0,
    maxStreak: 0,
    hintsUsed: 0,
    startedAt: new Date(),
    answers: [],
  };
}

function selectAdaptiveQuestions(memory: WhaleMemory, count: number): QuizQuestion[] {
  const topicScores = memory.quizHistory.topicScores;
  const selected: QuizQuestion[] = [];

  // Prioritize topics the user struggles with
  const weakTopics: string[] = [];
  const strongTopics: string[] = [];

  Object.entries(topicScores).forEach(([topic, score]) => {
    const accuracy = score.attempts > 0 ? score.correct / score.attempts : 0;
    if (accuracy < 0.6) weakTopics.push(topic);
    else if (accuracy > 0.8) strongTopics.push(topic);
  });

  // 60% from weak topics, 40% from strong/new
  const weakCount = Math.floor(count * 0.6);
  const otherCount = count - weakCount;

  // Select weak topic questions
  const weakQuestions = quizQuestions.filter(q => weakTopics.includes(q.topic));
  selected.push(...weakQuestions.sort(() => Math.random() - 0.5).slice(0, weakCount));

  // Fill rest with other questions
  const otherQuestions = quizQuestions.filter(q => !weakTopics.includes(q.topic));
  selected.push(...otherQuestions.sort(() => Math.random() - 0.5).slice(0, otherCount));

  return selected;
}

export function submitQuizAnswer(
  session: QuizSession,
  selectedIndex: number,
  memory: WhaleMemory
): { correct: boolean; session: QuizSession; memory: WhaleMemory } {
  const currentQuestion = session.questions[session.currentIndex];
  const correct = selectedIndex === currentQuestion.correctIndex;

  // Update session
  const newStreak = correct ? session.streak + 1 : 0;
  const updatedSession: QuizSession = {
    ...session,
    score: session.score + (correct ? currentQuestion.points * (1 + session.streak * 0.1) : 0),
    streak: newStreak,
    maxStreak: Math.max(session.maxStreak, newStreak),
    answers: [...session.answers, { questionId: currentQuestion.id, selectedIndex, correct }],
    currentIndex: session.currentIndex + 1,
  };

  // Update memory
  const topicScores = { ...memory.quizHistory.topicScores };
  if (!topicScores[currentQuestion.topic]) {
    topicScores[currentQuestion.topic] = { attempts: 0, correct: 0 };
  }
  topicScores[currentQuestion.topic].attempts++;
  if (correct) topicScores[currentQuestion.topic].correct++;

  const updatedMemory: WhaleMemory = {
    ...memory,
    relationshipLevel: Math.min(100, memory.relationshipLevel + (correct ? 2 : 1)),
    quizHistory: {
      ...memory.quizHistory,
      topicScores,
    },
  };

  return { correct, session: updatedSession, memory: updatedMemory };
}

export function completeQuiz(session: QuizSession, memory: WhaleMemory): WhaleMemory {
  return {
    ...memory,
    quizHistory: {
      ...memory.quizHistory,
      totalQuizzes: memory.quizHistory.totalQuizzes + 1,
      totalScore: memory.quizHistory.totalScore + session.score,
    },
    relationshipLevel: Math.min(100, memory.relationshipLevel + 5),
  };
}

// Whale Response Generators
export function getQuizIntroMessage(memory: WhaleMemory): string {
  const isReturning = memory.visitCount > 1;
  const hasQuizHistory = memory.quizHistory.totalQuizzes > 0;

  if (isReturning && hasQuizHistory) {
    const avgScore = Math.round(memory.quizHistory.totalScore / memory.quizHistory.totalQuizzes);
    return `*clicks thoughtfully* Welcome back! You've completed ${memory.quizHistory.totalQuizzes} quizzes with an average score of ${avgScore}. Ready to improve? I'll adjust the difficulty based on what you know!`;
  } else if (isReturning) {
    return `*surfaces with excitement* Ah, you've returned! I was hoping to test your knowledge. Would you like to try a quiz about life in the deep?`;
  } else {
    return `*playful clicking* Curious one, would you like to test your knowledge of the deep? I have questions ranging from simple surface facts to mysteries of the abyss!`;
  }
}

export function getQuizQuestionMessage(question: QuizQuestion, questionNumber: number, total: number): string {
  const prefixes = [
    "*clicks inquisitively*",
    "*contemplates*",
    "*echoes through the deep*",
    "*surfaces thoughtfully*",
  ];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];

  return `${prefix} Question ${questionNumber}/${total}:\n\n${question.question}`;
}

export function getQuizResultMessage(correct: boolean, question: QuizQuestion, streak: number): string {
  if (correct) {
    const streakBonus = streak > 1 ? ` (${streak} streak bonus!)` : '';
    const celebrations = [
      `*joyful breaching* Correct!${streakBonus} ${question.explanation}`,
      `*rapid clicking* Excellent!${streakBonus} ${question.explanation}`,
      `*whale song rises* You know the deep well!${streakBonus} ${question.explanation}`,
    ];
    return celebrations[Math.floor(Math.random() * celebrations.length)];
  } else {
    const correctAnswer = question.options[question.correctIndex];
    return `*gentle click* Not quite... The answer is: ${correctAnswer}\n\n${question.explanation}`;
  }
}

export function getQuizCompletionMessage(session: QuizSession, memory: WhaleMemory): string {
  const percentage = Math.round((session.answers.filter(a => a.correct).length / session.questions.length) * 100);
  const totalPoints = Math.round(session.score);

  let grade: string;
  let message: string;

  if (percentage >= 90) {
    grade = 'Leviathan Master';
    message = `*majestic breaching* Incredible! You truly understand the mysteries of the deep! ${totalPoints} points earned!`;
  } else if (percentage >= 70) {
    grade = 'Deep Diver';
    message = `*pleased clicking* Well done! You're becoming quite the cetacean scholar! ${totalPoints} points earned!`;
  } else if (percentage >= 50) {
    grade = 'Curious Explorer';
    message = `*encouraging clicks* A good effort! The ocean has more secrets to share. ${totalPoints} points earned!`;
  } else {
    grade = 'Surface Swimmer';
    message = `*patient humming* Every journey to the deep starts with questions. Return and try again! ${totalPoints} points earned!`;
  }

  const streakMessage = session.maxStreak > 2
    ? `\n\nBest streak: ${session.maxStreak} correct in a row!`
    : '';

  return `${message}\n\nRank: ${grade}${streakMessage}\n\nYour relationship with the deep grows stronger... (Level: ${memory.relationshipLevel}/100)`;
}

export function getMemoryAwareGreeting(memory: WhaleMemory): string {
  const daysSinceLastVisit = Math.floor(
    (new Date().getTime() - new Date(memory.lastVisit).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (memory.visitCount === 1) {
    return "Greetings, surface dweller! I am Physeter, voice of the deep. I sense your curiosity about the ocean's mysteries. What would you like to explore?";
  }

  if (daysSinceLastVisit > 30) {
    return `*emerges from shadow* The currents have not carried you here in many moons... ${memory.visitCount} visits, yet absence makes the ocean deeper. Welcome back, curious one.`;
  }

  if (daysSinceLastVisit > 7) {
    return `*recognizing clicks* Ah, you return! I've been counting the tides since we last spoke. Shall we continue where we left off? I remember you were curious about ${memory.favoriteTopics[0] || 'the deep'}.`;
  }

  if (memory.relationshipLevel > 50) {
    const nameRef = memory.userName ? `, ${memory.userName}` : '';
    return `*warm clicking* My friend${nameRef}! The currents whisper of your arrival. What shall we explore today? Perhaps a quiz to test your growing knowledge?`;
  }

  return `*surfaces gracefully* Welcome back! This is visit ${memory.visitCount}. Your knowledge of the deep grows with each return. Ask freely, or shall we test what you've learned?`;
}
```

### 5.2 Feature 2: Daily Challenge System with Whale Hints

This is a complete implementation for daily challenges:

```typescript
// File: app/lib/dailyChallenges.ts
// Complete Daily Challenge System

import { UserProgress } from './achievements';

export interface DailyChallenge {
  id: string;
  date: string;
  type: 'exploration' | 'conversation' | 'game' | 'learning';
  title: string;
  description: string;
  whaleIntroduction: string;
  requirement: {
    metric: keyof UserProgress | 'quiz_score' | 'new_facts';
    target: number;
    compareMode: 'absolute' | 'daily_increment';
  };
  reward: {
    points: number;
    badge?: string;
    specialMessage: string;
  };
  hints: string[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface DailyChallengeState {
  challenge: DailyChallenge;
  startValue: number;
  currentProgress: number;
  isCompleted: boolean;
  completedAt?: string;
  hintsRevealed: number;
}

const CHALLENGE_STATE_KEY = 'leviathan-daily-challenge';

// Challenge Templates
const challengeTemplates: Omit<DailyChallenge, 'id' | 'date'>[] = [
  // Exploration Challenges
  {
    type: 'exploration',
    title: 'Deep Diver',
    description: 'Reach 2000 meters in the dive simulation',
    whaleIntroduction: "*surfaces with determination* Today's challenge takes us to the midnight zone! Can you follow me to 2000 meters depth?",
    requirement: { metric: 'diveDepthReached', target: 2000, compareMode: 'absolute' },
    reward: {
      points: 50,
      badge: 'daily_diver',
      specialMessage: "*echoing clicks* You've touched the darkness where giants hunt! Magnificent!",
    },
    hints: [
      "Scroll slowly through the dive simulation section...",
      "The dive section shows depth as you scroll - keep going!",
      "You're close! The midnight zone awaits at 1000m, but go deeper!",
    ],
    difficulty: 'medium',
  },
  {
    type: 'exploration',
    title: 'Knowledge Seeker',
    description: 'Discover 8 new whale facts today',
    whaleIntroduction: "*thoughtful clicking* The ocean holds infinite knowledge! Today, discover 8 facts you haven't seen before.",
    requirement: { metric: 'factsDiscovered', target: 8, compareMode: 'daily_increment' },
    reward: {
      points: 40,
      specialMessage: "*joyful song* Your mind now holds wisdom of the deep! Well learned!",
    },
    hints: [
      "Click 'New Fact' in the Did You Know section...",
      "Try different categories to find new facts!",
      "Keep clicking - you're building your knowledge!",
    ],
    difficulty: 'easy',
  },
  {
    type: 'exploration',
    title: 'Full Tour',
    description: 'Visit all 6 main sections of the site',
    whaleIntroduction: "*graceful swimming* Let me guide you through my world! Visit every section today.",
    requirement: { metric: 'sectionsVisited', target: 6, compareMode: 'absolute' },
    reward: {
      points: 45,
      badge: 'tourist',
      specialMessage: "*pleased humming* You've swum through all my domains! A true explorer!",
    },
    hints: [
      "Scroll through the page to discover all sections...",
      "Look for the 3D viewer, dive simulation, facts, and more!",
      "The navigation hints show sections you haven't visited yet.",
    ],
    difficulty: 'easy',
  },

  // Conversation Challenges
  {
    type: 'conversation',
    title: 'Curious Questioner',
    description: 'Ask the whale 5 questions',
    whaleIntroduction: "*inviting clicks* I love sharing knowledge! Ask me 5 questions today - anything about the deep!",
    requirement: { metric: 'questionsAsked', target: 5, compareMode: 'daily_increment' },
    reward: {
      points: 30,
      specialMessage: "*warm resonance* Such wonderful curiosity! Our bond grows stronger.",
    },
    hints: [
      "Click the chat button to talk with me!",
      "Ask about anything - diving, echolocation, my family...",
      "Try asking 'why' or 'tell me more' for deeper conversation!",
    ],
    difficulty: 'easy',
  },
  {
    type: 'conversation',
    title: 'Deep Discussion',
    description: 'Explore 3 different topics with the whale',
    whaleIntroduction: "*contemplative clicking* Today, let's dive into different subjects! Ask me about 3 different aspects of whale life.",
    requirement: { metric: 'questionsAsked', target: 10, compareMode: 'daily_increment' },
    reward: {
      points: 50,
      specialMessage: "*ancient song* A true philosopher of the sea! Our connection deepens.",
    },
    hints: [
      "Try asking about different topics: diving, food, family, sounds...",
      "Each topic reveals new aspects of whale life!",
      "Look for suggested questions to explore new areas.",
    ],
    difficulty: 'medium',
  },

  // Game Challenges
  {
    type: 'game',
    title: 'Sonar Hunter',
    description: 'Score 200+ points in the echolocation game',
    whaleIntroduction: "*hunting clicks* The hunt is on! Can you locate prey as I do? Score 200 points in echolocation!",
    requirement: { metric: 'echolocationHighScore', target: 200, compareMode: 'absolute' },
    reward: {
      points: 60,
      badge: 'hunter',
      specialMessage: "*triumphant breaching* You hunt like a true whale! The squid tremble!",
    },
    hints: [
      "Click in the echolocation game area to send sonar pulses...",
      "Each type of prey has different point values!",
      "Avoid debris - it costs points. Hunt the squid!",
    ],
    difficulty: 'medium',
  },
  {
    type: 'game',
    title: 'Master Predator',
    description: 'Achieve a score of 400 in echolocation',
    whaleIntroduction: "*intense clicking* Only the greatest hunters achieve this... Can you score 400 in echolocation?",
    requirement: { metric: 'echolocationHighScore', target: 400, compareMode: 'absolute' },
    reward: {
      points: 100,
      badge: 'master_hunter',
      specialMessage: "*legendary whale song* You rival the greatest hunters of the deep! Incredible!",
    },
    hints: [
      "Use clicks efficiently - you have limited sonar pulses!",
      "Giant squid are worth the most points!",
      "Build streaks by finding multiple prey quickly!",
    ],
    difficulty: 'hard',
  },

  // Learning Challenges
  {
    type: 'learning',
    title: 'Quiz Champion',
    description: 'Complete a quiz with 80% or higher',
    whaleIntroduction: "*scholarly clicks* Test your knowledge today! Complete a quiz and score 80% or better!",
    requirement: { metric: 'quiz_score', target: 80, compareMode: 'absolute' },
    reward: {
      points: 70,
      badge: 'scholar',
      specialMessage: "*proud resonance* Your knowledge honors the ocean! A true cetacean scholar!",
    },
    hints: [
      "Type 'quiz' in the chat to start a quiz...",
      "Read each question carefully - hints are available!",
      "Build on what you've learned from exploring the site.",
    ],
    difficulty: 'medium',
  },
  {
    type: 'learning',
    title: 'Dedicated Student',
    description: 'Spend 10 minutes learning about whales',
    whaleIntroduction: "*patient clicking* Knowledge grows with time. Spend 10 minutes with me today, exploring and learning.",
    requirement: { metric: 'timeSpentSeconds', target: 600, compareMode: 'daily_increment' },
    reward: {
      points: 40,
      specialMessage: "*gentle song* Time spent learning is never wasted. You honor the deep!",
    },
    hints: [
      "Just keep exploring - read facts, play games, chat with me!",
      "Every interaction counts toward your learning time.",
      "Quality time with the ocean is its own reward.",
    ],
    difficulty: 'easy',
  },
];

// Generate today's challenge (deterministic based on date)
export function generateDailyChallenge(): DailyChallenge {
  const today = new Date().toISOString().split('T')[0];
  const seed = hashDate(today);
  const templateIndex = seed % challengeTemplates.length;
  const template = challengeTemplates[templateIndex];

  return {
    ...template,
    id: `daily_${today}`,
    date: today,
  };
}

function hashDate(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    const char = dateStr.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

// State Management
export function loadChallengeState(progress: UserProgress): DailyChallengeState | null {
  if (typeof window === 'undefined') return null;

  const saved = localStorage.getItem(CHALLENGE_STATE_KEY);
  const today = new Date().toISOString().split('T')[0];

  if (saved) {
    try {
      const state = JSON.parse(saved) as DailyChallengeState;
      // Check if it's today's challenge
      if (state.challenge.date === today) {
        // Update current progress
        return {
          ...state,
          currentProgress: getCurrentProgress(state.challenge, progress, state.startValue),
        };
      }
    } catch {
      // Fall through to create new
    }
  }

  // Create new daily challenge
  const challenge = generateDailyChallenge();
  const startValue = getStartValue(challenge, progress);
  const newState: DailyChallengeState = {
    challenge,
    startValue,
    currentProgress: 0,
    isCompleted: false,
    hintsRevealed: 0,
  };

  saveChallengeState(newState);
  return newState;
}

export function saveChallengeState(state: DailyChallengeState): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CHALLENGE_STATE_KEY, JSON.stringify(state));
}

function getStartValue(challenge: DailyChallenge, progress: UserProgress): number {
  const metric = challenge.requirement.metric;
  if (metric === 'quiz_score' || metric === 'new_facts') return 0;
  return (progress[metric] as number) || 0;
}

function getCurrentProgress(
  challenge: DailyChallenge,
  progress: UserProgress,
  startValue: number
): number {
  const metric = challenge.requirement.metric;

  if (metric === 'quiz_score' || metric === 'new_facts') {
    // These are tracked separately
    return 0;
  }

  const currentValue = (progress[metric] as number) || 0;

  if (challenge.requirement.compareMode === 'absolute') {
    return currentValue;
  } else {
    // daily_increment mode
    return currentValue - startValue;
  }
}

export function checkChallengeCompletion(state: DailyChallengeState): boolean {
  const { challenge, currentProgress } = state;

  if (challenge.requirement.compareMode === 'absolute') {
    return currentProgress >= challenge.requirement.target;
  } else {
    return currentProgress >= challenge.requirement.target;
  }
}

export function updateChallengeProgress(
  state: DailyChallengeState,
  progress: UserProgress
): DailyChallengeState {
  const currentProgress = getCurrentProgress(state.challenge, progress, state.startValue);
  const isCompleted = checkChallengeCompletion({ ...state, currentProgress });

  const newState: DailyChallengeState = {
    ...state,
    currentProgress,
    isCompleted,
    completedAt: isCompleted && !state.isCompleted ? new Date().toISOString() : state.completedAt,
  };

  saveChallengeState(newState);
  return newState;
}

export function revealHint(state: DailyChallengeState): DailyChallengeState {
  if (state.hintsRevealed >= state.challenge.hints.length) {
    return state;
  }

  const newState: DailyChallengeState = {
    ...state,
    hintsRevealed: state.hintsRevealed + 1,
  };

  saveChallengeState(newState);
  return newState;
}

// Whale Messages for Daily Challenges
export function getDailyChallengeGreeting(state: DailyChallengeState): string {
  if (state.isCompleted) {
    return state.challenge.reward.specialMessage +
      `\n\n*contented clicking* You've completed today's challenge! Return tomorrow for a new adventure.`;
  }

  const progressPercent = Math.round(
    (state.currentProgress / state.challenge.requirement.target) * 100
  );

  if (state.currentProgress === 0) {
    return state.challenge.whaleIntroduction +
      `\n\nChallenge: ${state.challenge.description}\nReward: ${state.challenge.reward.points} points` +
      (state.challenge.reward.badge ? ` + ${state.challenge.reward.badge} badge!` : '');
  }

  if (progressPercent >= 75) {
    return `*excited clicking* You're so close! ${progressPercent}% complete. Just a little more to finish today's challenge!`;
  }

  if (progressPercent >= 50) {
    return `*encouraging clicks* Halfway there! ${progressPercent}% of today's challenge complete. Keep going!`;
  }

  return `*patient humming* Making progress: ${progressPercent}% complete. ${state.challenge.description}`;
}

export function getHintMessage(state: DailyChallengeState): string | null {
  if (state.hintsRevealed >= state.challenge.hints.length) {
    return "*knowing clicks* I've shared all the hints I can. The rest is up to you, curious one!";
  }

  const hint = state.challenge.hints[state.hintsRevealed];
  return `*helpful clicking* Here's a hint: ${hint}`;
}

export function getChallengeCompletionMessage(state: DailyChallengeState): string {
  return `${state.challenge.reward.specialMessage}

Challenge Complete!
Reward: +${state.challenge.reward.points} points
${state.challenge.reward.badge ? `Badge Earned: ${state.challenge.reward.badge}` : ''}

*joyful whale song* Return tomorrow for a new adventure in the deep!`;
}

// Achievement Hints (based on user progress)
export function getAchievementHint(progress: UserProgress): string | null {
  const hints: { condition: () => boolean; hint: string }[] = [
    {
      condition: () => progress.diveDepthReached >= 1000 && progress.diveDepthReached < 3000 &&
                       !progress.unlockedAchievements.includes('abyssal_explorer'),
      hint: "*mysterious echo* The abyss calls to those who dare... Have you reached 3000 meters in the dive simulation?",
    },
    {
      condition: () => progress.echolocationHighScore >= 200 && progress.echolocationHighScore < 500 &&
                       !progress.unlockedAchievements.includes('master_echolocator'),
      hint: "*hunting clicks* You hunt well... but can you score 500 in echolocation? Only masters achieve this!",
    },
    {
      condition: () => progress.questionsAsked >= 15 && progress.questionsAsked < 25 &&
                       !progress.unlockedAchievements.includes('whale_whisperer'),
      hint: "*warm resonance* Our conversations grow deeper. Ask me 25 questions to become a true Whale Whisperer!",
    },
    {
      condition: () => progress.factsDiscovered >= 30 && progress.factsDiscovered < 40 &&
                       !progress.unlockedAchievements.includes('cetacean_expert'),
      hint: "*scholarly clicks* You know much about my kind! Discover all 40 facts to become a Cetacean Expert!",
    },
    {
      condition: () => progress.totalVisits >= 3 && progress.totalVisits < 5 &&
                       !progress.unlockedAchievements.includes('loyal_explorer'),
      hint: "*recognizing click* You return often! Visit 5 times to become a Loyal Explorer of the deep!",
    },
    {
      condition: () => !progress.easterEggsFound.includes('konami') && progress.totalVisits >= 3,
      hint: "*ancient memory* Old games from the surface world... up, up, down, down... the sequence echoes in the deep...",
    },
  ];

  // Return a random applicable hint
  const applicableHints = hints.filter(h => h.condition());
  if (applicableHints.length === 0) return null;

  const randomHint = applicableHints[Math.floor(Math.random() * applicableHints.length)];
  return randomHint.hint;
}
```

---

## 6. INTEGRATION GUIDE

### 6.1 Integrating Quiz Mode into TerminalQuery.tsx

Add these imports and state to the existing component:

```typescript
// Add to imports
import {
  QuizSession,
  WhaleMemory,
  loadWhaleMemory,
  saveWhaleMemory,
  createQuizSession,
  submitQuizAnswer,
  completeQuiz,
  getQuizIntroMessage,
  getQuizQuestionMessage,
  getQuizResultMessage,
  getQuizCompletionMessage,
  getMemoryAwareGreeting,
} from '../lib/whaleQuiz';

// Add to component state
const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
const [whaleMemory, setWhaleMemory] = useState<WhaleMemory | null>(null);

// Load memory on mount
useEffect(() => {
  const memory = loadWhaleMemory();
  setWhaleMemory(memory);
  saveWhaleMemory(memory);
}, []);

// Modify the generateResponse function to detect quiz triggers
const handleQuizTrigger = (query: string): boolean => {
  if (query.toLowerCase().includes('quiz') || query.toLowerCase().includes('test me')) {
    if (!quizSession) {
      const session = createQuizSession('mixed', whaleMemory!);
      setQuizSession(session);
      // Add quiz intro message
      addMessage({
        type: 'whale',
        content: getQuizIntroMessage(whaleMemory!) + '\n\n' +
                 getQuizQuestionMessage(session.questions[0], 1, session.questions.length) +
                 '\n\n' + formatOptions(session.questions[0].options),
      });
      return true;
    }
  }
  return false;
};
```

### 6.2 Adding Daily Challenges to the UI

Create a new component or integrate into existing header:

```typescript
// DailyChallengeBanner.tsx
'use client';

import { useState, useEffect } from 'react';
import { useProgress } from '../context/ProgressContext';
import {
  loadChallengeState,
  updateChallengeProgress,
  revealHint,
  getDailyChallengeGreeting,
  getHintMessage,
  DailyChallengeState,
} from '../lib/dailyChallenges';

export default function DailyChallengeBanner() {
  const { progress } = useProgress();
  const [challengeState, setChallengeState] = useState<DailyChallengeState | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    const state = loadChallengeState(progress);
    setChallengeState(state);
  }, []);

  useEffect(() => {
    if (challengeState) {
      const updated = updateChallengeProgress(challengeState, progress);
      setChallengeState(updated);
    }
  }, [progress]);

  if (!challengeState) return null;

  const progressPercent = Math.min(100, Math.round(
    (challengeState.currentProgress / challengeState.challenge.requirement.target) * 100
  ));

  return (
    <div className="fixed top-20 left-4 z-30 max-w-sm">
      <div
        className={`terminal-panel p-4 rounded-lg cursor-pointer transition-all ${
          challengeState.isCompleted ? 'border-green-500' : 'border-[#00FFFF]/50'
        }`}
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">
            {challengeState.isCompleted ? '✅' : '🎯'}
          </span>
          <div className="flex-1">
            <div className="text-xs text-gray-400">Daily Challenge</div>
            <div className="text-sm font-bold text-[#00FFFF]">
              {challengeState.challenge.title}
            </div>
            <div className="w-full h-1 bg-gray-800 rounded-full mt-1">
              <div
                className={`h-full rounded-full transition-all ${
                  challengeState.isCompleted ? 'bg-green-500' : 'bg-[#00FFFF]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {showDetails && (
          <div className="mt-4 pt-4 border-t border-[#00FFFF]/20">
            <p className="text-sm text-gray-300 mb-3">
              {challengeState.challenge.description}
            </p>
            <div className="flex justify-between text-xs text-gray-400 mb-2">
              <span>Progress: {progressPercent}%</span>
              <span>Reward: +{challengeState.challenge.reward.points} pts</span>
            </div>

            {!challengeState.isCompleted && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setChallengeState(revealHint(challengeState));
                }}
                className="text-xs text-[#00FFFF] hover:underline"
              >
                Need a hint? ({challengeState.hintsRevealed}/{challengeState.challenge.hints.length} revealed)
              </button>
            )}

            {challengeState.hintsRevealed > 0 && (
              <div className="mt-2 text-xs text-gray-400 italic">
                {challengeState.challenge.hints.slice(0, challengeState.hintsRevealed).map((hint, i) => (
                  <div key={i} className="mb-1">Hint {i + 1}: {hint}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 7. FUTURE ENHANCEMENTS

### 7.1 Roadmap

1. **Phase 1** (Current): Quiz mode, whale memory, daily challenges
2. **Phase 2**: Story mode implementation, emotional response system
3. **Phase 3**: Voice interaction, AI-guided 3D tours
4. **Phase 4**: Multiplayer challenges, community leaderboards

### 7.2 API Integration Considerations

For true AI conversation (beyond pre-written responses):
- Consider OpenAI or Anthropic API integration
- Maintain whale personality through system prompts
- Rate limiting and cost management
- Fallback to local responses when API unavailable

### 7.3 Analytics and Learning

Track these metrics for continuous improvement:
- Most asked questions
- Quiz performance by topic
- Daily challenge completion rates
- User retention and return rates
- Feature engagement metrics

---

## 8. CONCLUSION

This advanced AI system transforms the Leviathan Terminal from a static educational resource into an adaptive, personalized learning companion. The whale character becomes a memorable guide that remembers users, adapts to their knowledge level, and creates meaningful engagement through gamification and narrative elements.

Key benefits:
- **Retention**: Daily challenges and whale memory encourage return visits
- **Engagement**: Quiz mode and story content provide active learning
- **Personalization**: Adaptive difficulty ensures appropriate challenge levels
- **Emotional Connection**: Evolving relationship with the whale character
- **Educational Impact**: Spaced repetition improves long-term knowledge retention

The working code implementations for Quiz Mode and Daily Challenges provide an immediate foundation for enhancing user engagement while the broader design specifications offer a roadmap for future development.
