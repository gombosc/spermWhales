'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import Header from './Header';
import IntroSection from './IntroSection';
import Footer from './Footer';
import AppProvider from './AppProvider';
import { ErrorBoundary } from './ErrorBoundary';
import { WhaleViewerLoading, DiveSimulationLoading, SectionLoading } from './Loading';

// AI-powered feature components - lazy loaded for performance
const TerminalQuery = dynamic(() => import('./TerminalQuery'), {
  ssr: false,
});

const DynamicFacts = dynamic(() => import('./DynamicFacts'), {
  loading: () => <SectionLoading />,
});



const LearningPath = dynamic(() => import('./LearningPath'), {
  ssr: false,
});

const OceanSoundscape = dynamic(() => import('./OceanSoundscape'), {
  ssr: false,
});


// Lazy load heavy components for better initial page load
const WhaleViewer = dynamic(() => import('./WhaleViewer'), {
  loading: () => <WhaleViewerLoading />,
  ssr: false, // Three.js doesn't work with SSR
});

const DiveSimulation = dynamic(() => import('./DiveSimulation'), {
  loading: () => <DiveSimulationLoading />,
});

const SizeComparison = dynamic(() => import('./SizeComparison'), {
  loading: () => <SectionLoading />,
});

const BioacousticsSection = dynamic(() => import('./BioacousticsSection'), {
  loading: () => <SectionLoading />,
});

const IntelligenceSection = dynamic(() => import('./IntelligenceSection'), {
  loading: () => <SectionLoading />,
});

const DietSection = dynamic(() => import('./DietSection'), {
  loading: () => <SectionLoading />,
});

const EcologySection = dynamic(() => import('./EcologySection'), {
  loading: () => <SectionLoading />,
});

const DistributionSection = dynamic(() => import('./DistributionSection'), {
  loading: () => <SectionLoading />,
});

const InfoSections = dynamic(
  () => import('./InfoSections').then((mod) => ({
    default: () => (
      <>
        <mod.ReproductionSection />
        <div className="section-divider" />
        <mod.HistorySection />
      </>
    ),
  })),
  { loading: () => <SectionLoading /> }
);

export default function ClientApp() {
  return (
    <AppProvider>
      <main id="main-content" className="min-h-screen bg-[#0A0F1E] relative overflow-hidden">
        {/* Background ambient glow */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div
            className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-10"
            style={{
              background: 'radial-gradient(circle, #00FFFF 0%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-5"
            style={{
              background: 'radial-gradient(circle, #0080FF 0%, transparent 70%)',
              filter: 'blur(40px)',
            }}
          />
        </div>

        {/* Main content */}
        <div className="relative z-10">
          <Header />

          {/* Intro Section - Critical path, not lazy loaded */}
          <IntroSection />
          <div className="section-divider-wave" />

          {/* 3D Whale Viewer - Lazy loaded with error boundary */}
          <ErrorBoundary
            fallback={
              <div className="min-h-screen flex items-center justify-center bg-[#0A0F1E]">
                <div className="terminal-panel p-8 rounded-lg text-center max-w-md">
                  <h3 className="text-[#00FFFF] text-xl font-bold mb-2">
                    3D Viewer Unavailable
                  </h3>
                  <p className="text-gray-300 text-sm">
                    Unable to load the 3D visualization. Please try refreshing the page.
                  </p>
                </div>
              </div>
            }
          >
            <Suspense fallback={<WhaleViewerLoading />}>
              <WhaleViewer />
            </Suspense>
          </ErrorBoundary>
          <div className="section-divider-wave" />

          {/* Dive Simulation - Heavy component with GSAP */}
          <ErrorBoundary>
            <Suspense fallback={<DiveSimulationLoading />}>
              <DiveSimulation />
            </Suspense>
          </ErrorBoundary>
          <div className="section-divider" />

          {/* Size Comparison */}
          <Suspense fallback={<SectionLoading />}>
            <SizeComparison />
          </Suspense>
          <div className="section-divider" />

          {/* Bioacoustics Section */}
          <Suspense fallback={<SectionLoading />}>
            <BioacousticsSection />
          </Suspense>
          <div className="section-divider" />

          {/* Intelligence & Cognition Section */}
          <Suspense fallback={<SectionLoading />}>
            <IntelligenceSection />
          </Suspense>
          <div className="section-divider-wave" />

          {/* Diet Section */}
          <Suspense fallback={<SectionLoading />}>
            <DietSection />
          </Suspense>
          <div className="section-divider-wave" />

          {/* Ecology Section */}
          <Suspense fallback={<SectionLoading />}>
            <EcologySection />
          </Suspense>
          <div className="section-divider" />

          {/* Distribution Section */}
          <Suspense fallback={<SectionLoading />}>
            <DistributionSection />
          </Suspense>
          <div className="section-divider-wave" />

          {/* Info Sections (Reproduction & History) */}
          <Suspense fallback={<SectionLoading />}>
            <InfoSections />
          </Suspense>

          {/* Dynamic Facts Section */}
          <div className="section-divider" />
          <Suspense fallback={<SectionLoading />}>
            <DynamicFacts />
          </Suspense>

          <Footer />
        </div>

        {/* AI-powered floating components */}
        <TerminalQuery />
        <LearningPath />
        <OceanSoundscape />
      </main>
    </AppProvider>
  );
}
