'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import UnderwaterParticles from './effects/UnderwaterParticles';
import { PressureGauge } from './effects/DepthGauge';
import DiveWhale3D from './DiveWhale3D';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface DiveEvent {
  depth: number;
  title: string;
  description: string;
  icon: string;
  triggered: boolean;
}

const initialEvents: DiveEvent[] = [
  {
    depth: 100,
    title: 'Nitrogen Absorption Zone',
    description:
      'Critical "intermediate depth" where N2 absorbs into tissues. While alveolar collapse at ~200m prevents gas exchange at extreme depths, sperm whales spend significant time here during descent/ascent. The massive fat stores act as a "lipid sink," buffering N2 and preventing bubble formation. Pressure: 11 ATM.',
    icon: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
    triggered: false,
  },
  {
    depth: 300,
    title: 'Mammalian Dive Reflex',
    description:
      'Full activation of the dive reflex: bradycardia (heart rate drops to 4-10 bpm), peripheral vasoconstriction (blood shunted to brain and heart). Blood volume is disproportionately high; muscles are dark/black due to extreme myoglobin concentrations storing oxygen. Unlike beaked whales, sperm whales stay within their Aerobic Dive Limit (30-45 min).',
    icon: 'M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z',
    triggered: false,
  },
  {
    depth: 600,
    title: 'Mesopelagic Zone',
    description:
      'Less than 1% sunlight. Echolocation essential. Retia mirabilia ("wonderful nets") blood vessel networks absorb/redistribute gases during pressure changes. The whale now lives on a physiological knife-edge regarding gas saturation - rapid ascent would cause dissolved N2 to form emboli (decompression sickness). Pressure: 61 ATM.',
    icon: 'M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z',
    triggered: false,
  },
  {
    depth: 1000,
    title: 'Bathypelagic Entry',
    description:
      'Complete darkness in the midnight zone. The spermaceti organ may aid buoyancy control - cold seawater cools the wax via nasal passages, crystallizing it to increase density for passive sinking. This conserves oxygen during descent. Warming via blood flow aids ascent. The whale can "drift and listen" at neutral buoyancy. Pressure: 101 ATM.',
    icon: 'M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z',
    triggered: false,
  },
  {
    depth: 1500,
    title: 'Foraging Zone',
    description:
      'Prime depth for teuthophagy (squid-eating). Diet varies: Humboldt squid (Dosidicus gigas), Histioteuthids, occasionally giant squid (Architeuthis dux) or colossal squid (Mesonychoteuthis hamiltoni) in Antarctic waters. The global population consumes 110-320 million tons annually - rivaling all human fisheries combined.',
    icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
    triggered: false,
  },
  {
    depth: 2000,
    title: 'Terminal Buzz',
    description:
      'Upon prey detection, clicks accelerate from 2/sec to 600 clicks/sec - a high-resolution "buzz" for tracking fast-moving squid. Sperm whales are suction feeders: the piston-like tongue creates negative pressure to inhale prey. Teeth (lower jaw only) grasp large prey. Maximum confirmed depth: 2,250m. Pressure: 201 ATM.',
    icon: 'M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z',
    triggered: false,
  },
];

// Bubble component for parallax effect
function Bubble({ delay, size, left }: { delay: number; size: number; left: number }) {
  return (
    <div
      className="bubble absolute rounded-full bg-[#00FFFF]/20 backdrop-blur-sm"
      style={{
        width: size,
        height: size,
        left: `${left}%`,
        bottom: '-20px',
        animationDelay: `${delay}s`,
      }}
    />
  );
}

// Particle component for deep sea ambiance
function DeepSeaParticle({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute w-1 h-1 rounded-full bg-[#00FFFF]/30 animate-float"
      style={style}
    />
  );
}

export default function DiveSimulation() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const depthMeterRef = useRef<HTMLDivElement>(null);
  const heartRef = useRef<HTMLDivElement>(null);
  const triggersRef = useRef<ScrollTrigger[]>([]);

  const [depth, setDepth] = useState(0);
  const [heartRate, setHeartRate] = useState(60);
  const [events, setEvents] = useState(initialEvents);
  const [activeEvent, setActiveEvent] = useState<DiveEvent | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const maxDepth = 3000;

  // Generate random particles for ambient effect
  const particles = useRef(
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      style: {
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 5}s`,
        animationDuration: `${3 + Math.random() * 4}s`,
      },
    }))
  ).current;

  // Generate bubbles
  const bubbles = useRef(
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      delay: i * 0.5,
      size: 4 + Math.random() * 12,
      left: Math.random() * 100,
    }))
  ).current;

  // GSAP ScrollTrigger setup
  useEffect(() => {
    if (!sectionRef.current || isPaused) return;

    const section = sectionRef.current;

    // Clear any previous triggers from this component
    triggersRef.current.forEach((t) => t.kill());
    triggersRef.current = [];

    // Create scroll trigger for depth calculation and visibility
    const scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onEnter: () => setIsInView(true),
      onLeave: () => setIsInView(false),
      onEnterBack: () => setIsInView(true),
      onLeaveBack: () => setIsInView(false),
      onUpdate: (self) => {
        const progress = self.progress;
        const currentDepth = Math.floor(progress * maxDepth);
        setDepth(currentDepth);

        // Calculate heart rate
        const hr = Math.max(60 - progress * 50, 10);
        setHeartRate(Math.floor(hr));
      },
    });
    triggersRef.current.push(scrollTrigger);

    // Parallax effects for depth zone labels
    gsap.utils.toArray<HTMLElement>('.depth-zone-label').forEach((label, i) => {
      const tween = gsap.fromTo(
        label,
        { opacity: 0, y: 50 },
        {
          opacity: 0.3 - i * 0.05,
          y: 0,
          scrollTrigger: {
            trigger: label,
            start: 'top 80%',
            end: 'top 20%',
            scrub: 1,
          },
        }
      );
      // Track the ScrollTrigger created by this tween
      if (tween.scrollTrigger) {
        triggersRef.current.push(tween.scrollTrigger);
      }
    });

    // Animate HUD elements
    if (depthMeterRef.current) {
      const hudTween = gsap.fromTo(
        depthMeterRef.current,
        { x: -100, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
      if (hudTween.scrollTrigger) {
        triggersRef.current.push(hudTween.scrollTrigger);
      }
    }

    return () => {
      // Only kill triggers created by this component, not all ScrollTriggers
      triggersRef.current.forEach((t) => t.kill());
      triggersRef.current = [];
    };
  }, [isPaused]);

  // Event trigger effect - keeps notification until next milestone
  useEffect(() => {
    setEvents((prevEvents) => {
      let eventTriggered = false;
      const newEvents = prevEvents.map((event) => {
        if (!event.triggered && depth >= event.depth) {
          if (!eventTriggered) {
            eventTriggered = true;
            setActiveEvent(event);
          }
          return { ...event, triggered: true };
        }
        return event;
      });
      return newEvents;
    });
  }, [depth]);

  // Heart beat animation
  useEffect(() => {
    if (!heartRef.current) return;

    const pulseDuration = 60 / heartRate;

    gsap.to(heartRef.current, {
      scale: 1.2,
      duration: pulseDuration * 0.2,
      repeat: -1,
      yoyo: true,
      ease: 'power1.inOut',
    });

    return () => {
      gsap.killTweensOf(heartRef.current);
    };
  }, [heartRate]);

  // Background gradient based on depth
  const getBackgroundStyle = useCallback(() => {
    const progress = depth / maxDepth;

    // Surface to twilight zone colors
    const r = Math.floor(10 - progress * 10);
    const g = Math.floor(15 - progress * 15);
    const b = Math.floor(30 - progress * 25);

    return {
      background: `linear-gradient(to bottom,
        rgb(${r + 5}, ${g + 10}, ${b + 20}) 0%,
        rgb(${r}, ${g}, ${b}) 50%,
        rgb(0, 0, ${Math.floor(5 - progress * 5)}) 100%)`,
    };
  }, [depth]);

  return (
    <>
      {/* Fixed HUD Elements - only visible when dive section is in view */}
      {isInView && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {/* 3D Animated Whale - centered in viewport */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[75%] max-w-[900px] max-h-[600px]">
            <DiveWhale3D depth={depth} maxDepth={maxDepth} />
          </div>

          {/* Title - hides after initial scroll */}
          {depth < 50 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center pointer-events-auto transition-opacity duration-500">
              <div className="terminal-panel px-6 py-3 rounded-lg bg-[#0A0F1E]/90 backdrop-blur-sm">
                <h2 className="text-2xl md:text-3xl font-bold text-[#00FFFF] text-glow">
                  Dive Simulation
                </h2>
                <p className="text-sm text-gray-300 mt-1">Scroll to descend into the abyss</p>
              </div>
            </div>
          )}

          {/* Depth Meter */}
          <div
            ref={depthMeterRef}
            className="absolute left-4 bottom-20 terminal-panel p-4 rounded-lg pointer-events-auto"
          >
            <div className="text-xs text-gray-300 mb-1 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              DEPTH
            </div>
            <div className="text-3xl md:text-4xl font-bold text-[#00FFFF] tabular-nums">
              {depth.toLocaleString()}m
            </div>
            <div className="w-32 h-2 bg-gray-800 rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#00FFFF] to-[#0066FF] transition-all duration-300"
                style={{ width: `${(depth / maxDepth) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Surface</span>
              <span>{maxDepth}m</span>
            </div>

            {/* Pressure indicator */}
            <div className="mt-3 pt-3 border-t border-gray-700">
              <div className="text-xs text-gray-300">PRESSURE</div>
              <div className="text-lg font-bold text-blue-400">
                {Math.floor(1 + depth / 10)} ATM
              </div>
            </div>
          </div>

          {/* Circular Pressure Gauge */}
          <div className="absolute left-4 bottom-[420px] pointer-events-auto hidden md:block">
            <PressureGauge depth={depth} size={80} />
          </div>

          {/* Heart Rate Monitor */}
          <div className="absolute left-4 bottom-[280px] terminal-panel p-4 rounded-lg pointer-events-auto">
            <div className="text-xs text-gray-300 mb-1">HEART RATE</div>
            <div className="flex items-center gap-3">
              <div ref={heartRef} className="text-3xl text-red-500">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <span className="text-2xl font-bold text-red-400 tabular-nums">{heartRate}</span>
                <span className="text-sm text-gray-300 ml-1">bpm</span>
              </div>
            </div>

            {/* Heart rate status */}
            <div
              className={`text-xs mt-2 ${
                heartRate <= 20 ? 'text-red-400' : heartRate <= 40 ? 'text-yellow-400' : 'text-green-400'
              }`}
            >
              {heartRate <= 20 ? 'EXTREME BRADYCARDIA' : heartRate <= 40 ? 'BRADYCARDIA ACTIVE' : 'NORMAL RANGE'}
            </div>
          </div>

          {/* Dive Progress Markers */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-6 pointer-events-auto">
            {events.map((event) => (
              <div
                key={event.depth}
                className={`flex items-center gap-3 transition-all duration-500 ${
                  event.triggered ? 'opacity-100 scale-100' : 'opacity-30 scale-95'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                    event.triggered
                      ? 'bg-[#00FFFF]/20 border-[#00FFFF] shadow-[0_0_15px_rgba(0,255,255,0.5)]'
                      : 'border-gray-600'
                  }`}
                >
                  {event.triggered && (
                    <svg className="w-5 h-5 text-[#00FFFF]" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-300">{event.depth}m</div>
                  <div
                    className={`text-sm font-medium ${
                      event.triggered ? 'text-[#00FFFF]' : 'text-gray-500'
                    }`}
                  >
                    {event.title}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Active Event Popup - Bottom Center */}
          {activeEvent && (
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 terminal-panel p-5 rounded-lg w-[90%] max-w-2xl pointer-events-auto animate-fade-in">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-xs font-bold text-[#00FFFF] bg-[#00FFFF]/10 px-2 py-1 rounded">
                      {activeEvent.depth}m
                    </span>
                    <h4 className="text-lg font-bold text-white">{activeEvent.title}</h4>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed">{activeEvent.description}</p>
                </div>
                <button
                  onClick={() => setActiveEvent(null)}
                  className="text-gray-500 hover:text-white p-1 flex-shrink-0"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Pause/Resume Control */}
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="absolute top-4 right-4 terminal-panel p-2 rounded-lg pointer-events-auto hover:bg-[#00FFFF]/10 transition-colors"
            aria-label={isPaused ? 'Resume dive' : 'Pause dive'}
          >
            <svg className="w-5 h-5 text-[#00FFFF]" fill="currentColor" viewBox="0 0 20 20">
              {isPaused ? (
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                  clipRule="evenodd"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              )}
            </svg>
          </button>
        </div>
      )}

      <section
        id="dive"
        ref={sectionRef}
        className="relative"
        style={{
          height: '400vh',
          ...getBackgroundStyle(),
        }}
      >
        {/* Depth Zone Labels - Parallax */}
      <div ref={contentRef} className="absolute inset-0 pointer-events-none">
        <div className="depth-zone-label absolute top-[5%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/40 text-5xl md:text-7xl font-bold tracking-wider">
            SURFACE
          </div>
          <div className="text-gray-500 text-sm mt-2">0m - Sunlight Zone</div>
        </div>

        <div className="depth-zone-label absolute top-[18%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/30 text-4xl md:text-6xl font-bold tracking-wider">
            EPIPELAGIC
          </div>
          <div className="text-gray-600 text-sm mt-2">0m - 200m | Photic Zone</div>
        </div>

        <div className="depth-zone-label absolute top-[32%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/25 text-4xl md:text-5xl font-bold tracking-wider">
            MESOPELAGIC
          </div>
          <div className="text-gray-600 text-sm mt-2">200m - 1000m | Twilight Zone</div>
        </div>

        <div className="depth-zone-label absolute top-[48%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/40 text-4xl md:text-5xl font-bold tracking-wider">
            BATHYPELAGIC
          </div>
          <div className="text-gray-300 text-sm mt-2">1000m - 4000m | Midnight Zone</div>
        </div>

        <div className="depth-zone-label absolute top-[65%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/35 text-3xl md:text-4xl font-bold tracking-wider">
            HUNTING GROUNDS
          </div>
          <div className="text-gray-300 text-sm mt-2">Giant Squid Territory</div>
        </div>

        <div className="depth-zone-label absolute top-[85%] left-1/2 -translate-x-1/2 text-center">
          <div className="text-[#00FFFF]/10 text-2xl md:text-3xl font-bold tracking-wider">
            THE ABYSS
          </div>
          <div className="text-gray-700 text-sm mt-2">Maximum Dive Depth</div>
        </div>
      </div>
    </section>
    </>
  );
}
