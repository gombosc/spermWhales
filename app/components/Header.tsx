'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import { BiolumDot } from './effects/BioluminescentOrbs';

const navLinks = [
  { href: '#intro', label: 'Intro' },
  { href: '#viewer', label: '3D Viewer' },
  { href: '#dive', label: 'Dive' },
  { href: '#size', label: 'Size' },
  { href: '#bioacoustics', label: 'Bioacoustics' },
  { href: '#intelligence', label: 'Intelligence' },
  { href: '#diet', label: 'Diet' },
  { href: '#ecology', label: 'Ecology' },
  { href: '#distribution', label: 'Distribution' },
  { href: '#reproduction', label: 'Life Cycle' },
  { href: '#history', label: 'History' },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('#intro');
  const [scrollProgress, setScrollProgress] = useState(0);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  // Initial animation
  useEffect(() => {
    if (!headerRef.current) return;

    gsap.fromTo(
      headerRef.current,
      { y: -100, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.5 }
    );

    // Stagger nav links
    if (navRef.current) {
      gsap.fromTo(
        navRef.current.children,
        { y: -20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power2.out',
          delay: 0.8,
        }
      );
    }
  }, []);

  // Scroll detection for header background
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);

      // Calculate scroll progress for progress bar
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollHeight > 0 ? Math.min((window.scrollY / scrollHeight) * 100, 100) : 0;
      setScrollProgress(Math.round(progress));

      // Update active section based on scroll position
      const sections = navLinks.map((link) => link.href.slice(1));
      const scrollPosition = window.scrollY + 100;

      for (const sectionId of sections.reverse()) {
        const element = document.getElementById(sectionId);
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(`#${sectionId}`);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mobile menu animation
  useEffect(() => {
    if (!mobileMenuRef.current) return;

    if (isMenuOpen) {
      gsap.fromTo(
        mobileMenuRef.current,
        { height: 0, opacity: 0 },
        { height: 'auto', opacity: 1, duration: 0.3, ease: 'power2.out' }
      );

      gsap.fromTo(
        mobileMenuRef.current.children,
        { x: -20, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.3, stagger: 0.03, ease: 'power2.out' }
      );
    } else {
      gsap.to(mobileMenuRef.current, {
        height: 0,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
      });
    }
  }, [isMenuOpen]);

  // Smooth scroll handler
  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const element = document.querySelector(href);
      if (element) {
        const headerHeight = headerRef.current?.offsetHeight || 0;
        const targetPosition = element.getBoundingClientRect().top + window.scrollY - headerHeight;

        gsap.to(window, {
          scrollTo: { y: targetPosition, autoKill: false },
          duration: 1,
          ease: 'power3.inOut',
        });
      }
      setIsMenuOpen(false);
    },
    []
  );

  return (
    <header
      ref={headerRef}
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#0A0F1E]/95 backdrop-blur-md shadow-[0_0_20px_rgba(0,255,255,0.1)]'
          : 'bg-black/60 backdrop-blur-sm'
      }`}
    >
      {/* Subtle scanlines overlay */}
      <div className="absolute inset-0 crt-scanlines opacity-20 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between relative">
        {/* Logo */}
        <a
          href="#intro"
          onClick={(e) => handleNavClick(e, '#intro')}
          className="flex items-center gap-2 group"
        >
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-[#00FFFF]/20 rounded-full group-hover:animate-ping" />
            <div className="absolute inset-1 bg-[#00FFFF]/10 rounded-full" />
            <svg
              className="absolute inset-0 w-8 h-8 text-[#00FFFF] group-hover:scale-110 transition-transform"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 3c-4.97 0-9 3.358-9 7.5 0 2.232 1.224 4.229 3.141 5.574C5.714 17.694 4.857 19.143 4 20c1.714-.286 3.571-1.286 4.571-2.286.714.143 1.429.286 2.429.286 4.97 0 9-3.358 9-7.5S16.97 3 12 3z" />
            </svg>
          </div>
          <h1 className="text-[#00FFFF] text-lg md:text-xl font-bold text-glow group-hover:text-white transition-colors">
            Leviathan Terminal
          </h1>
        </a>

        {/* Desktop Navigation */}
        <nav ref={navRef} className="hidden lg:flex gap-1">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className={`relative px-3 py-2 text-sm transition-all rounded ${
                activeSection === link.href
                  ? 'text-[#00FFFF] text-glow'
                  : 'text-gray-300 hover:text-[#00FFFF]'
              }`}
            >
              {link.label}
              {activeSection === link.href && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-[#00FFFF] rounded-full" />
              )}
            </a>
          ))}
        </nav>

        {/* Status indicator - Desktop */}
        <div className="hidden md:flex lg:hidden items-center gap-2 text-xs text-gray-500">
          <BiolumDot size={8} color="#00FF88" pulse={true} />
          <span>ONLINE</span>
        </div>

        {/* Keyboard hint - Desktop only */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-gray-500">
          <kbd className="kbd">?</kbd>
          <span>Help</span>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden text-[#00FFFF] p-2 hover:bg-[#00FFFF]/10 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
          aria-expanded={isMenuOpen}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        ref={mobileMenuRef}
        className={`lg:hidden overflow-hidden ${isMenuOpen ? 'border-t border-[#00FFFF]/30' : ''}`}
        style={{ height: isMenuOpen ? 'auto' : 0 }}
      >
        <nav className="bg-[#0A0F1E]/95 backdrop-blur-md">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className={`flex items-center gap-3 px-4 py-3 transition-colors ${
                activeSection === link.href
                  ? 'bg-[#00FFFF]/10 text-[#00FFFF] border-l-2 border-[#00FFFF]'
                  : 'text-gray-300 hover:bg-[#00FFFF]/5 hover:text-[#00FFFF] border-l-2 border-transparent'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  activeSection === link.href ? 'bg-[#00FFFF]' : 'bg-gray-600'
                }`}
              />
              {link.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Progress bar at top */}
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00FFFF]/10"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={scrollProgress}
        aria-label="Page scroll progress"
      >
        <div
          className="h-full bg-gradient-to-r from-[#00FFFF] to-[#0066FF] transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
    </header>
  );
}
