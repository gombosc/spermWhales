'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import {
  UserProgress,
  initialProgress,
  achievements,
  calculateTotalPoints,
  getResearcherRank,
} from '../lib/achievements';

interface AchievementNotification {
  id: string;
  title: string;
  icon: string;
  points: number;
}

interface ProgressState extends UserProgress {
  isLoaded: boolean;
  notifications: AchievementNotification[];
}

type ProgressAction =
  | { type: 'LOAD_PROGRESS'; payload: UserProgress }
  | { type: 'VISIT_SECTION'; payload: string }
  | { type: 'DISCOVER_FACT' }
  | { type: 'ASK_QUESTION' }
  | { type: 'UPDATE_ECHOLOCATION_SCORE'; payload: number }
  | { type: 'UPDATE_DIVE_DEPTH'; payload: number }
  | { type: 'INCREMENT_TIME' }
  | { type: 'INCREMENT_INTERACTION' }
  | { type: 'FIND_EASTER_EGG'; payload: string }
  | { type: 'UNLOCK_ACHIEVEMENT'; payload: string }
  | { type: 'DISMISS_NOTIFICATION'; payload: string }
  | { type: 'CHECK_TIME_ACHIEVEMENT' };

const STORAGE_KEY = 'leviathan-progress';

function checkAndUnlockAchievements(state: ProgressState): string[] {
  const newUnlocks: string[] = [];

  achievements.forEach((achievement) => {
    if (state.unlockedAchievements.includes(achievement.id)) return;

    let shouldUnlock = false;

    switch (achievement.id) {
      case 'first_dive':
        shouldUnlock = state.diveDepthReached >= 100;
        break;
      case 'twilight_zone':
        shouldUnlock = state.diveDepthReached >= 200;
        break;
      case 'midnight_zone':
        shouldUnlock = state.diveDepthReached >= 1000;
        break;
      case 'abyssal_explorer':
        shouldUnlock = state.diveDepthReached >= 3000;
        break;
      case 'full_tour':
        shouldUnlock = state.sectionsVisited.length >= 6;
        break;
      case 'curious_mind':
        shouldUnlock = state.factsDiscovered >= 10;
        break;
      case 'whale_scholar':
        shouldUnlock = state.factsDiscovered >= 25;
        break;
      case 'cetacean_expert':
        shouldUnlock = state.factsDiscovered >= 40;
        break;
      case 'first_question':
        shouldUnlock = state.questionsAsked >= 1;
        break;
      case 'deep_conversation':
        shouldUnlock = state.questionsAsked >= 10;
        break;
      case 'whale_whisperer':
        shouldUnlock = state.questionsAsked >= 25;
        break;
      case 'sonar_novice':
        shouldUnlock = state.echolocationHighScore >= 100;
        break;
      case 'sonar_hunter':
        shouldUnlock = state.echolocationHighScore >= 300;
        break;
      case 'master_echolocator':
        shouldUnlock = state.echolocationHighScore >= 500;
        break;
      case 'dedicated_researcher':
        shouldUnlock = state.timeSpentSeconds >= 600;
        break;
      case 'return_visitor':
        shouldUnlock = state.totalVisits >= 2;
        break;
      case 'loyal_explorer':
        shouldUnlock = state.totalVisits >= 5;
        break;
      case 'click_master':
        shouldUnlock = state.interactionsCount >= 100;
        break;
      case 'night_owl':
        const hour = new Date().getHours();
        shouldUnlock = hour >= 0 && hour < 5;
        break;
      case 'konami_whale':
        shouldUnlock = state.easterEggsFound.includes('konami');
        break;
      case 'moby_dick':
        shouldUnlock = state.easterEggsFound.includes('moby');
        break;
      case 'whale_song':
        shouldUnlock = state.easterEggsFound.includes('whale_song');
        break;
      case 'completionist':
        const otherAchievements = achievements.filter(a => a.id !== 'completionist');
        shouldUnlock = otherAchievements.every(a =>
          state.unlockedAchievements.includes(a.id) || newUnlocks.includes(a.id)
        );
        break;
    }

    if (shouldUnlock) {
      newUnlocks.push(achievement.id);
    }
  });

  return newUnlocks;
}

function progressReducer(state: ProgressState, action: ProgressAction): ProgressState {
  let newState = state;

  switch (action.type) {
    case 'LOAD_PROGRESS':
      return {
        ...state,
        ...action.payload,
        isLoaded: true,
        totalVisits: action.payload.totalVisits + 1,
        lastVisit: new Date().toISOString(),
      };

    case 'VISIT_SECTION':
      if (state.sectionsVisited.includes(action.payload)) return state;
      newState = {
        ...state,
        sectionsVisited: [...state.sectionsVisited, action.payload],
      };
      break;

    case 'DISCOVER_FACT':
      newState = {
        ...state,
        factsDiscovered: state.factsDiscovered + 1,
      };
      break;

    case 'ASK_QUESTION':
      newState = {
        ...state,
        questionsAsked: state.questionsAsked + 1,
      };
      break;

    case 'UPDATE_ECHOLOCATION_SCORE':
      if (action.payload <= state.echolocationHighScore) return state;
      newState = {
        ...state,
        echolocationHighScore: action.payload,
      };
      break;

    case 'UPDATE_DIVE_DEPTH':
      if (action.payload <= state.diveDepthReached) return state;
      newState = {
        ...state,
        diveDepthReached: action.payload,
      };
      break;

    case 'INCREMENT_TIME':
      newState = {
        ...state,
        timeSpentSeconds: state.timeSpentSeconds + 1,
      };
      break;

    case 'INCREMENT_INTERACTION':
      newState = {
        ...state,
        interactionsCount: state.interactionsCount + 1,
      };
      break;

    case 'FIND_EASTER_EGG':
      if (state.easterEggsFound.includes(action.payload)) return state;
      newState = {
        ...state,
        easterEggsFound: [...state.easterEggsFound, action.payload],
      };
      break;

    case 'UNLOCK_ACHIEVEMENT':
      if (state.unlockedAchievements.includes(action.payload)) return state;
      const achievement = achievements.find(a => a.id === action.payload);
      return {
        ...state,
        unlockedAchievements: [...state.unlockedAchievements, action.payload],
        notifications: achievement
          ? [...state.notifications, {
              id: action.payload,
              title: achievement.title,
              icon: achievement.icon,
              points: achievement.points,
            }]
          : state.notifications,
      };

    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter(n => n.id !== action.payload),
      };

    case 'CHECK_TIME_ACHIEVEMENT':
      // Just trigger achievement check
      break;

    default:
      return state;
  }

  // Check for new achievements
  const newUnlocks = checkAndUnlockAchievements(newState);
  if (newUnlocks.length > 0) {
    const newNotifications = newUnlocks.map(id => {
      const a = achievements.find(ach => ach.id === id)!;
      return { id, title: a.title, icon: a.icon, points: a.points };
    });

    newState = {
      ...newState,
      unlockedAchievements: [...newState.unlockedAchievements, ...newUnlocks],
      notifications: [...newState.notifications, ...newNotifications],
    };
  }

  return newState;
}

interface ProgressContextType {
  progress: ProgressState;
  visitSection: (section: string) => void;
  discoverFact: () => void;
  askQuestion: () => void;
  updateEcholocationScore: (score: number) => void;
  updateDiveDepth: (depth: number) => void;
  findEasterEgg: (egg: string) => void;
  dismissNotification: (id: string) => void;
  incrementInteraction: () => void;
  getTotalPoints: () => number;
  getRank: () => ReturnType<typeof getResearcherRank>;
}

const ProgressContext = createContext<ProgressContextType | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [progress, dispatch] = useReducer(progressReducer, {
    ...initialProgress,
    isLoaded: false,
    notifications: [],
  });

  const hasSaved = useRef(false);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'LOAD_PROGRESS', payload: parsed });
      } catch {
        dispatch({ type: 'LOAD_PROGRESS', payload: initialProgress });
      }
    } else {
      dispatch({ type: 'LOAD_PROGRESS', payload: initialProgress });
    }
  }, []);

  // Save progress to localStorage
  useEffect(() => {
    if (!progress.isLoaded) return;

    // Debounce save
    const timeout = setTimeout(() => {
      const toSave: UserProgress = {
        unlockedAchievements: progress.unlockedAchievements,
        sectionsVisited: progress.sectionsVisited,
        factsDiscovered: progress.factsDiscovered,
        questionsAsked: progress.questionsAsked,
        echolocationHighScore: progress.echolocationHighScore,
        diveDepthReached: progress.diveDepthReached,
        timeSpentSeconds: progress.timeSpentSeconds,
        interactionsCount: progress.interactionsCount,
        easterEggsFound: progress.easterEggsFound,
        lastVisit: progress.lastVisit,
        totalVisits: progress.totalVisits,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      hasSaved.current = true;
    }, 500);

    return () => clearTimeout(timeout);
  }, [progress]);

  // Time tracking
  useEffect(() => {
    if (!progress.isLoaded) return;

    const interval = setInterval(() => {
      dispatch({ type: 'INCREMENT_TIME' });
    }, 1000);

    return () => clearInterval(interval);
  }, [progress.isLoaded]);

  // Check for night owl achievement
  useEffect(() => {
    if (!progress.isLoaded) return;
    dispatch({ type: 'CHECK_TIME_ACHIEVEMENT' });
  }, [progress.isLoaded]);

  const visitSection = useCallback((section: string) => {
    dispatch({ type: 'VISIT_SECTION', payload: section });
  }, []);

  const discoverFact = useCallback(() => {
    dispatch({ type: 'DISCOVER_FACT' });
  }, []);

  const askQuestion = useCallback(() => {
    dispatch({ type: 'ASK_QUESTION' });
  }, []);

  const updateEcholocationScore = useCallback((score: number) => {
    dispatch({ type: 'UPDATE_ECHOLOCATION_SCORE', payload: score });
  }, []);

  const updateDiveDepth = useCallback((depth: number) => {
    dispatch({ type: 'UPDATE_DIVE_DEPTH', payload: depth });
  }, []);

  const findEasterEgg = useCallback((egg: string) => {
    dispatch({ type: 'FIND_EASTER_EGG', payload: egg });
  }, []);

  const dismissNotification = useCallback((id: string) => {
    dispatch({ type: 'DISMISS_NOTIFICATION', payload: id });
  }, []);

  const incrementInteraction = useCallback(() => {
    dispatch({ type: 'INCREMENT_INTERACTION' });
  }, []);

  const getTotalPoints = useCallback(() => {
    return calculateTotalPoints(progress.unlockedAchievements);
  }, [progress.unlockedAchievements]);

  const getRank = useCallback(() => {
    return getResearcherRank(getTotalPoints());
  }, [getTotalPoints]);

  return (
    <ProgressContext.Provider
      value={{
        progress,
        visitSection,
        discoverFact,
        askQuestion,
        updateEcholocationScore,
        updateDiveDepth,
        findEasterEgg,
        dismissNotification,
        incrementInteraction,
        getTotalPoints,
        getRank,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
