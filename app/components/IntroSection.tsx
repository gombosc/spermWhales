'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import UnderwaterParticles from './effects/UnderwaterParticles';
import BioluminescentOrbs from './effects/BioluminescentOrbs';
import { PulseRing } from './effects/BioluminescentOrbs';

const quickFacts = [
  {
    label: 'Brain Mass',
    value: '9 kg',
    description: 'Largest brain on Earth',
    detail: '6x heavier than human brain'
  },
  {
    label: 'Maximum Dive',
    value: '120+ min',
    description: 'Up to 2 hours underwater',
    detail: 'Typical dives: 35-45 min'
  },
  {
    label: 'Sound Level',
    value: '236 dB',
    description: 'Loudest animal sound',
    detail: 'Louder than a jet engine'
  },
  {
    label: 'Maximum Depth',
    value: '2,250 m',
    description: 'Confirmed dive depth',
    detail: 'Deepest diving mammal'
  },
  {
    label: 'Body Length',
    value: '18 m',
    description: 'Adult male length',
    detail: 'Largest toothed predator'
  },
  {
    label: 'Daily Food',
    value: '900 kg',
    description: 'Squid consumed daily',
    detail: '3% of body weight'
  },
];

export default function IntroSection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const latinRef = useRef<HTMLParagraphElement>(null);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const factsRef = useRef<HTMLDivElement>(null);
  const sonarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Create timeline for staggered entrance
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Title animation
      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { opacity: 0, y: 50, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 1 }
        );
      }

      // Subtitle
      if (subtitleRef.current) {
        tl.fromTo(
          subtitleRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.5'
        );
      }

      // Latin name
      if (latinRef.current) {
        tl.fromTo(
          latinRef.current,
          { opacity: 0, letterSpacing: '0.5em' },
          { opacity: 1, letterSpacing: '0.1em', duration: 0.8 },
          '-=0.4'
        );
      }

      // Description
      if (descriptionRef.current) {
        tl.fromTo(
          descriptionRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.8 },
          '-=0.3'
        );
      }

      // Facts grid - stagger each card
      if (factsRef.current) {
        const factCards = factsRef.current.children;
        tl.fromTo(
          factCards,
          { opacity: 0, y: 40, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
          },
          '-=0.4'
        );
      }

      // Continuous sonar pulse animation
      if (sonarRef.current) {
        const sonarContainer = sonarRef.current;

        const createPulse = () => {
          const pulse = document.createElement('div');
          pulse.className = 'absolute inset-0 rounded-full border border-[#00FFFF]';
          sonarContainer.appendChild(pulse);

          gsap.fromTo(
            pulse,
            { scale: 1, opacity: 0.6 },
            {
              scale: 3,
              opacity: 0,
              duration: 3,
              ease: 'power1.out',
              onComplete: () => pulse.remove(),
            }
          );
        };

        // Initial pulse
        createPulse();

        // Recurring pulses
        const pulseInterval = setInterval(createPulse, 2000);

        return () => clearInterval(pulseInterval);
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Hover/focus animation for fact cards
  const handleCardInteraction = (e: React.MouseEvent<HTMLDivElement> | React.FocusEvent<HTMLDivElement>, entering: boolean) => {
    gsap.to(e.currentTarget, {
      scale: entering ? 1.05 : 1,
      boxShadow: entering
        ? '0 0 20px rgba(0, 255, 255, 0.3)'
        : '0 0 5px rgba(0, 255, 255, 0.1)',
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-10 relative overflow-hidden"
    >
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-radial from-[#0A0F1E] via-[#0A0F1E] to-[#050810] opacity-80" />

      {/* Underwater particle effects */}
      <UnderwaterParticles density="low" depth={0} />

      {/* Bioluminescent orbs */}
      <BioluminescentOrbs count={12} colors="cyan" intensity="subtle" />

      {/* Depth vignette for immersion */}
      <div className="absolute inset-0 depth-vignette-light pointer-events-none" />

      {/* Sonar Effect Background */}
      <div
        ref={sonarRef}
        className="absolute w-64 h-64 md:w-96 md:h-96 rounded-full pointer-events-none"
        style={{ top: '15%', left: '5%' }}
      />

      {/* Secondary sonar */}
      <div
        className="absolute w-48 h-48 rounded-full pointer-events-none opacity-30"
        style={{ bottom: '20%', right: '10%' }}
      >
        <div className="absolute inset-0 rounded-full border border-[#00FFFF] animate-ping" />
      </div>

      {/* Additional pulsing ring effect */}
      <div className="absolute top-1/4 right-[20%] opacity-40 pointer-events-none hidden md:block">
        <PulseRing size={120} duration={3} />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-[#00FFFF]/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-4xl text-center z-10 relative">
        <h2
          ref={titleRef}
          className="text-4xl md:text-6xl lg:text-7xl font-bold text-[#00FFFF] text-glow mb-6"
        >
          The Deep Observer
        </h2>

        <p
          ref={subtitleRef}
          className="text-lg md:text-xl lg:text-2xl text-gray-300 mb-4"
        >
          An interactive exploration of the sperm whale
        </p>

        <p
          ref={latinRef}
          className="text-[#00FFFF] text-sm md:text-base italic mb-10 tracking-wider"
        >
          Physeter macrocephalus
        </p>

        <p
          ref={descriptionRef}
          className="text-gray-300 mb-12 max-w-2xl mx-auto text-sm md:text-base leading-relaxed"
        >
          Dive into the world of Earth&apos;s largest toothed predator. Explore their
          remarkable anatomy, witness their incredible deep-sea hunting behavior,
          and discover the complex social structures that define their existence.
        </p>

        {/* Quick Facts Grid */}
        <div
          ref={factsRef}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-12"
        >
          {quickFacts.map((fact) => (
            <div
              key={fact.label}
              tabIndex={0}
              role="article"
              aria-label={`${fact.label}: ${fact.value}. ${fact.description}. ${fact.detail}`}
              className="terminal-panel p-4 md:p-5 rounded-lg cursor-default group focus:outline-none focus-ring"
              onMouseEnter={(e) => handleCardInteraction(e, true)}
              onMouseLeave={(e) => handleCardInteraction(e, false)}
              onFocus={(e) => handleCardInteraction(e, true)}
              onBlur={(e) => handleCardInteraction(e, false)}
            >
              <div className="text-2xl md:text-3xl font-bold text-[#00FFFF] text-glow">
                {fact.value}
              </div>
              <div className="text-sm md:text-base text-gray-300 font-medium mt-1">
                {fact.label}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {fact.description}
              </div>
              <div className="text-xs text-[#00FFFF]/60 mt-1 opacity-0 group-hover:opacity-100 group-focus:opacity-100 transition-opacity">
                {fact.detail}
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[#00FFFF]/50 text-sm flex flex-col items-center gap-2 z-10">
        <span className="animate-pulse">Scroll to explore</span>
        <div className="w-6 h-10 border-2 border-[#00FFFF]/50 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-[#00FFFF]/50 rounded-full mt-2 animate-bounce" />
        </div>
      </div>
    </section>
  );
}
