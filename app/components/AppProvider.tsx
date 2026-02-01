'use client';

import { useState, useEffect, ReactNode } from 'react';
import LoadingScreen from './effects/LoadingScreen';
import { OnboardingProvider } from './ui/OnboardingHints';
import {
  useKeyboardNavigation,
  KeyboardShortcutsModal,
  SectionIndicator,
  SkipToContent,
  SectionAnnouncer,
} from './ui/KeyboardNavigation';

interface AppProviderProps {
  children: ReactNode;
}

function AppContent({ children }: { children: ReactNode }) {
  const { currentSection, sections, navigateToSection, showShortcuts, setShowShortcuts } =
    useKeyboardNavigation();

  return (
    <>
      <SkipToContent />
      <SectionAnnouncer currentSection={currentSection} />
      <SectionIndicator
        currentSection={currentSection}
        sections={sections}
        onNavigate={navigateToSection}
      />
      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
      />
      {children}
    </>
  );
}

export default function AppProvider({ children }: AppProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Check if this is a return visit (loading was seen recently)
    const lastVisit = localStorage.getItem('leviathan-last-visit');
    const now = Date.now();
    const oneHour = 60 * 60 * 1000;

    if (lastVisit && now - parseInt(lastVisit) < oneHour) {
      // Skip loading for return visits within an hour
      setIsLoading(false);
      setShowContent(true);
    } else {
      localStorage.setItem('leviathan-last-visit', now.toString());
    }
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
    setTimeout(() => setShowContent(true), 100);
  };

  return (
    <OnboardingProvider>
      {/* Loading Screen */}
      {isLoading && <LoadingScreen onComplete={handleLoadingComplete} minDuration={2500} />}

      {/* Main Content */}
      <div
        className={`transition-opacity duration-500 ${
          showContent ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* CRT Flicker Effect */}
        <div className="crt-flicker">
          {/* Scanlines */}
          <div className="crt-scanlines fixed inset-0 pointer-events-none z-[999]" />

          <AppContent>{children}</AppContent>
        </div>
      </div>
    </OnboardingProvider>
  );
}
