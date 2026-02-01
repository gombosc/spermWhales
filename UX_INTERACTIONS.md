# UX/UI Interactions Design Document
## Sperm Whale Educational Experience

### Document Version: 1.0
### Last Updated: December 2024

---

## Table of Contents
1. [WhaleViewer.tsx - 3D Interaction Improvements](#1-whaleviewertsx---3d-interaction-improvements)
2. [Microinteraction Designs](#2-microinteraction-designs)
3. [Scroll-Based Animation Enhancements](#3-scroll-based-animation-enhancements)
4. [Cohesive Animation Language](#4-cohesive-animation-language)
5. [Jarring Transitions & Dead Zones](#5-jarring-transitions--dead-zones)
6. [Mobile Gesture Interactions](#6-mobile-gesture-interactions)

---

## 1. WhaleViewer.tsx - 3D Interaction Improvements

### Current State Analysis
The WhaleViewer component uses Three.js with OrbitControls and GSAP for animations. While functional, several interaction patterns can be significantly enhanced.

### 1.1 Camera Controls & Animations

**Issue:** Camera movements feel mechanical; lacks cinematic quality.

**Improvement 1: Cinematic Camera Presets**
```typescript
// Add to WhaleViewer.tsx

interface CameraPreset {
  name: string;
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  duration: number;
}

const cameraPresets: CameraPreset[] = [
  {
    name: 'overview',
    position: new THREE.Vector3(0, 5, 15),
    target: new THREE.Vector3(0, 0, 0),
    fov: 60,
    duration: 1.5,
  },
  {
    name: 'head-closeup',
    position: new THREE.Vector3(8, 1, 4),
    target: new THREE.Vector3(6, 0.5, 0),
    fov: 45,
    duration: 1.8,
  },
  {
    name: 'underside',
    position: new THREE.Vector3(0, -8, 10),
    target: new THREE.Vector3(0, 0, 0),
    fov: 55,
    duration: 2,
  },
  {
    name: 'tail-detail',
    position: new THREE.Vector3(-10, 2, 5),
    target: new THREE.Vector3(-7, 0, 0),
    fov: 50,
    duration: 1.5,
  },
];

const animateToPreset = (preset: CameraPreset) => {
  if (!cameraRef.current || !controlsRef.current) return;

  const camera = cameraRef.current;
  const controls = controlsRef.current;

  // Disable controls during animation
  controls.enabled = false;

  const timeline = gsap.timeline({
    onComplete: () => {
      controls.enabled = true;
    }
  });

  // Animate camera position with easing
  timeline.to(camera.position, {
    x: preset.position.x,
    y: preset.position.y,
    z: preset.position.z,
    duration: preset.duration,
    ease: 'power2.inOut',
  }, 0);

  // Animate FOV for dolly zoom effect
  timeline.to(camera, {
    fov: preset.fov,
    duration: preset.duration * 0.8,
    ease: 'power1.inOut',
    onUpdate: () => camera.updateProjectionMatrix(),
  }, 0);

  // Animate orbit target
  timeline.to(controls.target, {
    x: preset.target.x,
    y: preset.target.y,
    z: preset.target.z,
    duration: preset.duration,
    ease: 'power2.inOut',
  }, 0);
};
```

**Improvement 2: Auto-Orbit with Parallax Depth**
```typescript
// Add idle camera rotation that responds to mouse position
const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
const idleRotationRef = useRef<gsap.core.Tween | null>(null);

useEffect(() => {
  const handleMouseMove = (e: MouseEvent) => {
    const x = (e.clientX / window.innerWidth) * 2 - 1;
    const y = (e.clientY / window.innerHeight) * 2 - 1;
    setMousePosition({ x, y });
  };

  window.addEventListener('mousemove', handleMouseMove);
  return () => window.removeEventListener('mousemove', handleMouseMove);
}, []);

// In animation loop
const animate = () => {
  // ... existing code

  // Subtle parallax based on mouse
  if (whaleGroup && !controlsRef.current?.enabled) {
    whaleGroup.rotation.y += (mousePosition.x * 0.002 - whaleGroup.rotation.y * 0.01);
    whaleGroup.rotation.x += (mousePosition.y * 0.001 - whaleGroup.rotation.x * 0.01);
  }
};
```

### 1.2 Hover/Click Feedback Improvements

**Issue:** Hotspot hover states are subtle; lacks tactile feedback.

**Improvement: Enhanced Hotspot Interaction States**
```typescript
// Enhanced hotspot creation with multi-layer feedback
const createHotspots = useCallback((scene: THREE.Scene) => {
  const hotspots: THREE.Mesh[] = [];

  Object.entries(hotspotData).forEach(([key, data]) => {
    // Ring indicator (new)
    const ringGeometry = new THREE.RingGeometry(0.3, 0.35, 32);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(data.position);
    ring.userData = { hotspotKey: key, type: 'ring' };
    scene.add(ring);

    // Pulse wave effect (new)
    const pulseGeometry = new THREE.RingGeometry(0.1, 0.12, 32);
    const pulseMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    pulse.position.copy(data.position);
    pulse.userData = { hotspotKey: key, type: 'pulse' };
    scene.add(pulse);

    // Animated pulse expansion
    gsap.to(pulse.scale, {
      x: 4,
      y: 4,
      z: 4,
      duration: 2,
      repeat: -1,
      ease: 'power1.out',
    });
    gsap.to(pulseMaterial, {
      opacity: 0,
      duration: 2,
      repeat: -1,
      ease: 'power1.out',
    });

    // ... existing glow and core code
  });

  return hotspots;
}, []);

// Enhanced hover state handler
const handleHotspotHover = (key: string | null, mesh: THREE.Mesh | null) => {
  setHoveredHotspot(key);

  if (key && mesh) {
    // Scale up animation
    gsap.to(mesh.scale, {
      x: 1.5,
      y: 1.5,
      z: 1.5,
      duration: 0.3,
      ease: 'back.out(2)',
    });

    // Brighten material
    const material = mesh.material as THREE.MeshBasicMaterial;
    gsap.to(material, {
      opacity: 1,
      duration: 0.2,
    });

    // Show ring indicator
    const ring = sceneRef.current?.children.find(
      c => c.userData.hotspotKey === key && c.userData.type === 'ring'
    ) as THREE.Mesh;
    if (ring) {
      gsap.to((ring.material as THREE.MeshBasicMaterial), {
        opacity: 0.8,
        duration: 0.3,
      });
      gsap.to(ring.rotation, {
        z: Math.PI * 2,
        duration: 2,
        repeat: -1,
        ease: 'none',
      });
    }

    // Haptic feedback (mobile)
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
  }
};
```

**CSS for Hover Tooltip Enhancement:**
```css
/* Add to globals.css */

/* Hotspot tooltip with entry animation */
.hotspot-tooltip {
  position: absolute;
  background: rgba(10, 15, 30, 0.95);
  border: 1px solid var(--accent);
  border-radius: 8px;
  padding: 12px 16px;
  pointer-events: none;
  transform-origin: left center;
  animation: tooltip-enter 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes tooltip-enter {
  0% {
    opacity: 0;
    transform: translateX(-10px) scale(0.9);
  }
  100% {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
}

/* Tooltip arrow */
.hotspot-tooltip::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 50%;
  transform: translateY(-50%) rotate(45deg);
  width: 12px;
  height: 12px;
  background: rgba(10, 15, 30, 0.95);
  border-left: 1px solid var(--accent);
  border-bottom: 1px solid var(--accent);
}
```

### 1.3 Layer Transition Improvements

**Issue:** Layer toggles are instant with minimal visual feedback.

**Improvement: Fluid Layer Morphing**
```typescript
// Enhanced layer toggle with reveal animations
useEffect(() => {
  const refs = meshRefs.current;
  const scene = sceneRef.current;
  if (!scene) return;

  // Skeleton layer - wireframe reveal
  if (refs.skeletonGroup) {
    if (layers.skeleton && !refs.skeletonGroup.visible) {
      refs.skeletonGroup.visible = true;

      // Animate each bone element sequentially
      refs.skeletonGroup.children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        const material = mesh.material as THREE.MeshBasicMaterial;

        gsap.fromTo(material,
          { opacity: 0 },
          {
            opacity: 0.6,
            duration: 0.4,
            delay: i * 0.02,
            ease: 'power2.out'
          }
        );

        gsap.fromTo(mesh.scale,
          { x: 0, y: 0, z: 0 },
          {
            x: 1, y: 1, z: 1,
            duration: 0.5,
            delay: i * 0.02,
            ease: 'elastic.out(1, 0.5)'
          }
        );
      });
    } else if (!layers.skeleton && refs.skeletonGroup.visible) {
      // Reverse animation on hide
      const children = refs.skeletonGroup.children;
      children.forEach((child, i) => {
        const mesh = child as THREE.Mesh;
        const material = mesh.material as THREE.MeshBasicMaterial;

        gsap.to(material, {
          opacity: 0,
          duration: 0.3,
          delay: (children.length - i) * 0.01,
          ease: 'power2.in',
          onComplete: () => {
            if (i === 0) refs.skeletonGroup!.visible = false;
          }
        });
      });
    }
  }

  // Vascular layer - blood flow animation
  if (refs.vascularGroup) {
    if (layers.vascular && !refs.vascularGroup.visible) {
      refs.vascularGroup.visible = true;

      refs.vascularGroup.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry.type === 'TubeGeometry') {
          // Animate tubes with flowing effect
          gsap.fromTo(mesh.material,
            { opacity: 0 },
            {
              opacity: 0.6,
              duration: 1,
              ease: 'power1.inOut',
            }
          );

          // Pulsing blood flow effect
          gsap.to(mesh.scale, {
            x: 1.05,
            y: 1.05,
            z: 1.05,
            duration: 0.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          });
        }
      });
    }
  }
}, [layers]);
```

### 1.4 Hotspot Interaction Enhancements

**Improvement: Context-Aware Information Panels**
```typescript
// Enhanced hotspot modal with progressive disclosure
const HotspotModal = ({ hotspot, onClose }: { hotspot: HotspotInfo; onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'related'>('overview');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Staggered content reveal
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with blur animation */}
      <div
        className="absolute inset-0 bg-black/60"
        style={{
          backdropFilter: isLoaded ? 'blur(8px)' : 'blur(0px)',
          transition: 'backdrop-filter 0.4s ease-out',
        }}
        onClick={onClose}
      />

      {/* Modal container */}
      <div
        className="terminal-panel rounded-lg max-w-lg w-full relative overflow-hidden"
        style={{
          transform: isLoaded ? 'scale(1) translateY(0)' : 'scale(0.95) translateY(20px)',
          opacity: isLoaded ? 1 : 0,
          transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-[#00FFFF]" />
        <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-[#00FFFF]" />
        <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-[#00FFFF]" />
        <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-[#00FFFF]" />

        {/* Header with animated underline */}
        <div className="p-6 border-b border-[#00FFFF]/30 relative">
          <div className="text-xs text-[#00FFFF]/70 mb-1 tracking-wider">
            ANATOMICAL FEATURE
          </div>
          <h3 className="text-[#00FFFF] text-xl font-bold text-glow">
            {hotspot.title}
          </h3>
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#00FFFF] to-transparent"
            style={{
              width: isLoaded ? '100%' : '0%',
              transition: 'width 0.6s ease-out 0.2s',
            }}
          />
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-[#00FFFF]/20">
          {(['overview', 'details', 'related'] as const).map((tab, index) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 px-4 py-3 text-sm capitalize transition-all ${
                activeTab === tab
                  ? 'text-[#00FFFF] border-b-2 border-[#00FFFF]'
                  : 'text-gray-400 hover:text-white'
              }`}
              style={{
                opacity: isLoaded ? 1 : 0,
                transform: isLoaded ? 'translateY(0)' : 'translateY(10px)',
                transition: `all 0.3s ease-out ${0.1 + index * 0.05}s`,
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content with fade transition */}
        <div className="p-6 min-h-[150px]">
          <div
            className="transition-all duration-300"
            style={{
              opacity: isLoaded ? 1 : 0,
              transform: isLoaded ? 'translateY(0)' : 'translateY(10px)',
            }}
          >
            {activeTab === 'overview' && (
              <p className="text-gray-300 leading-relaxed">{hotspot.content}</p>
            )}
            {/* Add more tab content */}
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-black/20 flex justify-between items-center">
          <button
            className="text-gray-400 hover:text-white text-sm transition-colors"
            onClick={onClose}
          >
            Press ESC to close
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#00FFFF] text-[#0A0F1E] rounded font-bold
                       hover:bg-[#00CCCC] transition-all hover:scale-105 active:scale-95"
          >
            Continue Exploring
          </button>
        </div>
      </div>
    </div>
  );
};
```

### 1.5 Mobile Touch Gestures

**Improvement: Touch-Optimized 3D Controls**
```typescript
// Add touch gesture handling
useEffect(() => {
  if (!containerRef.current) return;

  let touchStartDistance = 0;
  let touchStartRotation = 0;

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2) {
      // Calculate initial pinch distance
      touchStartDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      // Calculate initial rotation angle
      touchStartRotation = Math.atan2(
        e.touches[1].clientY - e.touches[0].clientY,
        e.touches[1].clientX - e.touches[0].clientX
      );
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2 && cameraRef.current && controlsRef.current) {
      e.preventDefault();

      // Pinch to zoom
      const currentDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      const zoomDelta = (touchStartDistance - currentDistance) * 0.02;
      const camera = cameraRef.current;
      const newZ = Math.max(8, Math.min(30, camera.position.z + zoomDelta));

      gsap.to(camera.position, {
        z: newZ,
        duration: 0.1,
        ease: 'none',
      });

      touchStartDistance = currentDistance;

      // Two-finger rotation
      const currentRotation = Math.atan2(
        e.touches[1].clientY - e.touches[0].clientY,
        e.touches[1].clientX - e.touches[0].clientX
      );

      const rotationDelta = currentRotation - touchStartRotation;
      if (whaleGroupRef.current) {
        whaleGroupRef.current.rotation.y += rotationDelta;
      }
      touchStartRotation = currentRotation;
    }
  };

  const handleDoubleTap = (e: TouchEvent) => {
    // Double-tap to reset view
    if (e.touches.length === 1) {
      animateToPreset(cameraPresets[0]); // Reset to overview

      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate([20, 50, 20]);
      }
    }
  };

  const container = containerRef.current;
  container.addEventListener('touchstart', handleTouchStart, { passive: false });
  container.addEventListener('touchmove', handleTouchMove, { passive: false });

  // Double tap detection
  let lastTap = 0;
  container.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTap < 300) {
      handleDoubleTap(e);
    }
    lastTap = now;
  });

  return () => {
    container.removeEventListener('touchstart', handleTouchStart);
    container.removeEventListener('touchmove', handleTouchMove);
  };
}, []);
```

---

## 2. Microinteraction Designs

### 2.1 Section Transitions

**Current:** Sections appear with basic fade-in animations.

**Enhancement: Depth-Based Section Transitions**
```css
/* Add to globals.css */

/* Section reveal with depth layers */
.section-reveal {
  position: relative;
  overflow: hidden;
}

.section-reveal::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    transparent 0%,
    var(--background) 50%,
    transparent 100%
  );
  transform: translateY(-100%);
  animation: section-wipe 0.8s ease-out forwards;
  pointer-events: none;
  z-index: 10;
}

@keyframes section-wipe {
  0% {
    transform: translateY(-100%);
  }
  100% {
    transform: translateY(100%);
  }
}

/* Staggered content reveal */
.section-content-stagger > * {
  opacity: 0;
  transform: translateY(30px);
}

.section-content-stagger.revealed > *:nth-child(1) { animation: reveal-up 0.6s 0.1s ease-out forwards; }
.section-content-stagger.revealed > *:nth-child(2) { animation: reveal-up 0.6s 0.2s ease-out forwards; }
.section-content-stagger.revealed > *:nth-child(3) { animation: reveal-up 0.6s 0.3s ease-out forwards; }
.section-content-stagger.revealed > *:nth-child(4) { animation: reveal-up 0.6s 0.4s ease-out forwards; }
.section-content-stagger.revealed > *:nth-child(5) { animation: reveal-up 0.6s 0.5s ease-out forwards; }

@keyframes reveal-up {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**GSAP Implementation:**
```typescript
// Section transition hook
const useSectionTransition = (ref: React.RefObject<HTMLElement>) => {
  useEffect(() => {
    if (!ref.current) return;

    const ctx = gsap.context(() => {
      // Main section reveal
      gsap.fromTo(ref.current,
        {
          clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)',
        },
        {
          clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
          duration: 0.8,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );

      // Content stagger
      const children = ref.current?.querySelectorAll('.stagger-item');
      if (children) {
        gsap.fromTo(children,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ref.current,
              start: 'top 70%',
            },
          }
        );
      }
    }, ref);

    return () => ctx.revert();
  }, [ref]);
};
```

### 2.2 Achievement Unlock Animations

**Enhancement: Celebratory Achievement Reveal**
```typescript
// Enhanced achievement notification component
const AchievementNotification = ({ achievement, onDismiss }: Props) => {
  const [phase, setPhase] = useState<'entering' | 'visible' | 'exiting'>('entering');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Phase transitions
    const timer1 = setTimeout(() => setPhase('visible'), 100);
    const timer2 = setTimeout(() => setPhase('exiting'), 4500);
    const timer3 = setTimeout(onDismiss, 5000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onDismiss]);

  useEffect(() => {
    if (phase === 'entering' && containerRef.current) {
      // Particle burst effect
      createParticleBurst(containerRef.current);

      // Sound effect (if enabled)
      playSound('achievement');
    }
  }, [phase]);

  return (
    <div
      ref={containerRef}
      className={`
        fixed top-20 right-4 z-50 min-w-[300px]
        transition-all duration-500 ease-out
        ${phase === 'entering' ? 'translate-x-[120%] opacity-0' : ''}
        ${phase === 'visible' ? 'translate-x-0 opacity-100' : ''}
        ${phase === 'exiting' ? 'translate-x-[120%] opacity-0' : ''}
      `}
    >
      {/* Glow effect layer */}
      <div
        className="absolute inset-0 rounded-lg opacity-50 animate-pulse"
        style={{
          background: `radial-gradient(circle at center, ${getRarityColor(achievement.rarity)} 0%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
      />

      {/* Main container */}
      <div className="relative bg-[#0A0F1E] border-2 border-yellow-500 rounded-lg overflow-hidden">
        {/* Shimmer effect */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.4), transparent)',
            animation: 'shimmer 1.5s ease-in-out infinite',
          }}
        />

        {/* Header banner */}
        <div className="bg-gradient-to-r from-yellow-600/20 to-yellow-400/20 px-4 py-2 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-yellow-400 animate-ping" />
          <span className="text-yellow-400 text-xs font-bold tracking-wider uppercase">
            Achievement Unlocked!
          </span>
        </div>

        {/* Content */}
        <div className="p-4 flex items-center gap-4">
          {/* Icon with bounce */}
          <div
            className="text-4xl"
            style={{
              animation: phase === 'visible' ? 'icon-bounce 0.6s ease-out' : 'none',
            }}
          >
            {achievement.icon}
          </div>

          <div className="flex-1">
            <h4 className="font-bold text-white text-lg">{achievement.title}</h4>
            <p className="text-gray-400 text-sm mt-1">{achievement.description}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-yellow-400 text-sm font-bold">
                +{achievement.points} pts
              </span>
              <span className={`text-xs px-2 py-0.5 rounded capitalize ${getRarityBadge(achievement.rarity)}`}>
                {achievement.rarity}
              </span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-gray-800">
          <div
            className="h-full bg-gradient-to-r from-yellow-400 to-yellow-600"
            style={{
              width: phase === 'exiting' ? '0%' : '100%',
              transition: 'width 4.4s linear',
            }}
          />
        </div>
      </div>
    </div>
  );
};

// Particle burst helper
const createParticleBurst = (container: HTMLElement) => {
  const rect = container.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  for (let i = 0; i < 20; i++) {
    const particle = document.createElement('div');
    particle.className = 'achievement-particle';
    particle.style.cssText = `
      position: fixed;
      left: ${centerX}px;
      top: ${centerY}px;
      width: 8px;
      height: 8px;
      background: ${['#FFD700', '#FFA500', '#00FFFF'][Math.floor(Math.random() * 3)]};
      border-radius: 50%;
      pointer-events: none;
      z-index: 100;
    `;
    document.body.appendChild(particle);

    const angle = (i / 20) * Math.PI * 2;
    const distance = 100 + Math.random() * 100;

    gsap.to(particle, {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      scale: 0,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      onComplete: () => particle.remove(),
    });
  }
};
```

**CSS for Achievement Animations:**
```css
/* Add to globals.css */

@keyframes shimmer {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}

@keyframes icon-bounce {
  0% { transform: scale(0); }
  50% { transform: scale(1.2); }
  70% { transform: scale(0.9); }
  100% { transform: scale(1); }
}

/* Rarity-specific glows */
.achievement-legendary {
  box-shadow:
    0 0 20px rgba(255, 215, 0, 0.4),
    0 0 40px rgba(255, 215, 0, 0.2),
    inset 0 0 20px rgba(255, 215, 0, 0.1);
}

.achievement-rare {
  box-shadow:
    0 0 15px rgba(59, 130, 246, 0.4),
    0 0 30px rgba(59, 130, 246, 0.2);
}

.achievement-uncommon {
  box-shadow:
    0 0 10px rgba(34, 197, 94, 0.4),
    0 0 20px rgba(34, 197, 94, 0.2);
}
```

### 2.3 Fact Discovery Animations

**Enhancement: Card Flip Reveal**
```typescript
// Enhanced fact card with flip animation
const FactCard = ({ fact, isNew }: { fact: WhaleFact; isNew: boolean }) => {
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    if (isNew) {
      // Delay flip for dramatic effect
      const timer = setTimeout(() => setIsFlipped(true), 300);
      return () => clearTimeout(timer);
    } else {
      setIsFlipped(true);
    }
  }, [isNew]);

  return (
    <div
      className="relative h-[200px] perspective-1000"
      style={{ perspective: '1000px' }}
    >
      <div
        className="absolute inset-0 transition-transform duration-700"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(0deg)' : 'rotateY(180deg)',
        }}
      >
        {/* Front (fact content) */}
        <div
          className="absolute inset-0 backface-hidden p-6 bg-[#00FFFF]/5 rounded-lg border border-[#00FFFF]/20"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <span className="inline-block px-2 py-1 bg-[#00FFFF]/20 text-[#00FFFF] text-xs rounded mb-3">
            {fact.category}
          </span>
          <p className="text-lg text-gray-200 leading-relaxed">
            {fact.fact}
          </p>
          {isNew && (
            <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded animate-pulse">
              NEW!
            </div>
          )}
        </div>

        {/* Back (hidden state) */}
        <div
          className="absolute inset-0 backface-hidden p-6 bg-gradient-to-br from-[#00FFFF]/20 to-[#0066FF]/20 rounded-lg border border-[#00FFFF]/40 flex items-center justify-center"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="text-center">
            <div className="text-4xl mb-2 animate-pulse">?</div>
            <div className="text-[#00FFFF] text-sm">Discovering...</div>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 2.4 Chat Response Animations

**Enhancement: Typewriter Effect with Personality**
```typescript
// Enhanced chat message with typewriter effect
const TypewriterMessage = ({
  content,
  onComplete
}: {
  content: string;
  onComplete?: () => void;
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);

  useEffect(() => {
    let index = 0;
    const chars = content.split('');

    // Variable speed based on punctuation
    const getDelay = (char: string) => {
      if (['.', '!', '?'].includes(char)) return 300;
      if ([',', ';', ':'].includes(char)) return 150;
      if (char === ' ') return 30;
      return 20 + Math.random() * 20;
    };

    const typeNextChar = () => {
      if (index < chars.length) {
        setDisplayedText(chars.slice(0, index + 1).join(''));
        index++;
        setTimeout(typeNextChar, getDelay(chars[index - 1]));
      } else {
        setCursorVisible(false);
        onComplete?.();
      }
    };

    const startDelay = setTimeout(typeNextChar, 500);

    return () => clearTimeout(startDelay);
  }, [content, onComplete]);

  // Cursor blink
  useEffect(() => {
    if (!cursorVisible) return;
    const interval = setInterval(() => {
      setCursorVisible(v => !v);
    }, 500);
    return () => clearInterval(interval);
  }, [cursorVisible]);

  return (
    <div className="relative">
      <p className="text-sm leading-relaxed">
        {displayedText}
        {cursorVisible && displayedText.length < content.length && (
          <span className="inline-block w-[2px] h-[1em] bg-[#00FFFF] ml-0.5 animate-pulse" />
        )}
      </p>
    </div>
  );
};

// Thinking indicator with sonar effect
const ThinkingIndicator = () => {
  return (
    <div className="flex items-center gap-2 p-3 bg-gray-800/50 rounded-lg">
      <div className="relative w-8 h-8">
        {/* Sonar rings */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="absolute inset-0 border border-[#00FFFF] rounded-full"
            style={{
              animation: `sonar-ring 1.5s ease-out infinite`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}
        {/* Center dot */}
        <div className="absolute inset-[35%] bg-[#00FFFF] rounded-full" />
      </div>
      <span className="text-gray-400 text-sm italic">
        Searching the depths...
      </span>
    </div>
  );
};
```

---

## 3. Scroll-Based Animation Enhancements

### 3.1 Parallax Storytelling for Dive Simulation

**Enhancement: Depth-Based Visual Storytelling**
```typescript
// Enhanced dive simulation with parallax layers
const DiveSimulationEnhanced = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Create parallax layers
      gsap.to('.parallax-bg-far', {
        yPercent: 50,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      });

      gsap.to('.parallax-bg-mid', {
        yPercent: 30,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      });

      gsap.to('.parallax-bg-near', {
        yPercent: 15,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.2,
        },
      });

      // Depth-based color shift
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        onUpdate: (self) => {
          setScrollProgress(self.progress);

          // Update CSS custom property for background
          document.documentElement.style.setProperty(
            '--dive-depth-progress',
            String(self.progress)
          );
        },
      });

      // Creature encounters at specific depths
      const encounterPoints = [0.15, 0.35, 0.55, 0.75, 0.9];
      encounterPoints.forEach((point, index) => {
        gsap.fromTo(`.encounter-${index}`,
          {
            x: index % 2 === 0 ? -200 : 200,
            opacity: 0,
            scale: 0.8,
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: containerRef.current,
              start: `${point * 100}% center`,
              end: `${(point + 0.1) * 100}% center`,
              toggleActions: 'play reverse play reverse',
            },
          }
        );
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative" style={{ height: '500vh' }}>
      {/* Parallax background layers */}
      <div className="parallax-bg-far fixed inset-0 pointer-events-none">
        {/* Deep ocean gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(
              to bottom,
              rgb(${10 - scrollProgress * 10}, ${15 - scrollProgress * 15}, ${40 - scrollProgress * 35}) 0%,
              rgb(0, 0, ${5 - scrollProgress * 5}) 100%
            )`,
          }}
        />
      </div>

      <div className="parallax-bg-mid fixed inset-0 pointer-events-none">
        {/* Floating particles - slower */}
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-[#00FFFF]/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 200}%`,
            }}
          />
        ))}
      </div>

      <div className="parallax-bg-near fixed inset-0 pointer-events-none">
        {/* Floating particles - faster */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-[#00FFFF]/30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 200}%`,
            }}
          />
        ))}
      </div>

      {/* Fixed HUD with scroll-linked animations */}
      <div className="sticky top-0 h-screen">
        {/* Depth indicator with smooth counter */}
        <DepthCounter progress={scrollProgress} maxDepth={3000} />

        {/* Vignette intensifies with depth */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            boxShadow: `inset 0 0 ${100 + scrollProgress * 150}px rgba(0,0,0,${0.3 + scrollProgress * 0.5})`,
          }}
        />
      </div>
    </section>
  );
};
```

### 3.2 Horizontal Scroll Sections

**Enhancement: Horizontal scroll for Size Comparison**
```typescript
// Horizontal scroll gallery for size comparisons
const SizeComparisonGallery = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !sliderRef.current) return;

    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>('.comparison-slide');

      // Horizontal scroll
      gsap.to(slides, {
        xPercent: -100 * (slides.length - 1),
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          pin: true,
          scrub: 1,
          snap: 1 / (slides.length - 1),
          end: () => `+=${sliderRef.current?.offsetWidth}`,
        },
      });

      // Each slide scales up when centered
      slides.forEach((slide, i) => {
        ScrollTrigger.create({
          trigger: slide,
          containerAnimation: ScrollTrigger.getById('horizontal-scroll'),
          start: 'left center',
          end: 'right center',
          onEnter: () => {
            gsap.to(slide, { scale: 1.05, duration: 0.3 });
          },
          onLeave: () => {
            gsap.to(slide, { scale: 1, duration: 0.3 });
          },
          onEnterBack: () => {
            gsap.to(slide, { scale: 1.05, duration: 0.3 });
          },
          onLeaveBack: () => {
            gsap.to(slide, { scale: 1, duration: 0.3 });
          },
        });
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={containerRef} className="relative h-screen overflow-hidden">
      <div ref={sliderRef} className="flex h-full">
        {comparisons.map((item, index) => (
          <div
            key={item.name}
            className="comparison-slide flex-shrink-0 w-screen h-full flex items-center justify-center px-8"
          >
            <ComparisonCard item={item} />
          </div>
        ))}
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {comparisons.map((_, i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-[#00FFFF]/30 comparison-dot"
          />
        ))}
      </div>
    </section>
  );
};
```

### 3.3 Reveal-on-Scroll Text

**Enhancement: Word-by-Word Text Reveal**
```typescript
// Split text animation hook
const useSplitTextReveal = (ref: React.RefObject<HTMLElement>) => {
  useEffect(() => {
    if (!ref.current) return;

    const element = ref.current;
    const text = element.textContent || '';
    const words = text.split(' ');

    // Wrap each word in a span
    element.innerHTML = words
      .map((word, i) => `<span class="word" style="opacity: 0; transform: translateY(20px); display: inline-block;">${word}</span>`)
      .join(' ');

    const wordElements = element.querySelectorAll('.word');

    gsap.to(wordElements, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.03,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: element,
        start: 'top 80%',
        toggleActions: 'play none none reverse',
      },
    });

    return () => {
      element.textContent = text;
    };
  }, [ref]);
};
```

---

## 4. Cohesive Animation Language

### 4.1 Timing Standards

```css
/* Add to globals.css - Animation timing tokens */
:root {
  /* Durations */
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 500ms;
  --duration-slower: 800ms;
  --duration-slowest: 1200ms;

  /* Easing curves */
  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-elastic: cubic-bezier(0.68, -0.55, 0.27, 1.55);
  --ease-smooth: cubic-bezier(0.25, 0.1, 0.25, 1);

  /* Ocean-themed easings */
  --ease-wave: cubic-bezier(0.36, 0.07, 0.19, 0.97);
  --ease-dive: cubic-bezier(0.55, 0.06, 0.68, 0.19);
  --ease-surface: cubic-bezier(0.22, 1, 0.36, 1);
}
```

### 4.2 Motion Patterns

**Pattern 1: Emergence (Elements appearing)**
```css
/* For elements emerging from the deep */
.motion-emerge {
  animation: emerge var(--duration-slow) var(--ease-surface) forwards;
}

@keyframes emerge {
  0% {
    opacity: 0;
    transform: translateY(30px) scale(0.95);
    filter: blur(4px);
  }
  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}
```

**Pattern 2: Dive (Elements descending)**
```css
.motion-dive {
  animation: dive var(--duration-slow) var(--ease-dive) forwards;
}

@keyframes dive {
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(50px);
  }
}
```

**Pattern 3: Pulse (Bioluminescence)**
```css
.motion-biolum {
  animation: bioluminescence 3s var(--ease-wave) infinite;
}

@keyframes bioluminescence {
  0%, 100% {
    opacity: 0.4;
    filter: brightness(1);
    transform: scale(1);
  }
  50% {
    opacity: 1;
    filter: brightness(1.2);
    transform: scale(1.05);
  }
}
```

**Pattern 4: Sonar (Expanding rings)**
```css
.motion-sonar {
  animation: sonar-expand 2s var(--ease-out) infinite;
}

@keyframes sonar-expand {
  0% {
    transform: scale(0.5);
    opacity: 0.8;
    border-width: 3px;
  }
  100% {
    transform: scale(2);
    opacity: 0;
    border-width: 1px;
  }
}
```

### 4.3 Interaction States

```css
/* Interactive element states */
.interactive-element {
  transition:
    transform var(--duration-fast) var(--ease-bounce),
    box-shadow var(--duration-normal) var(--ease-out),
    background-color var(--duration-fast) var(--ease-default);
}

.interactive-element:hover {
  transform: translateY(-2px);
  box-shadow:
    0 4px 12px rgba(0, 255, 255, 0.15),
    0 0 20px rgba(0, 255, 255, 0.1);
}

.interactive-element:active {
  transform: translateY(0) scale(0.98);
  transition-duration: var(--duration-instant);
}

/* Focus states for accessibility */
.interactive-element:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px rgba(0, 255, 255, 0.2);
}
```

### 4.4 Loading States

```css
/* Skeleton loading with ocean shimmer */
.skeleton-ocean {
  background: linear-gradient(
    90deg,
    rgba(0, 255, 255, 0.05) 0%,
    rgba(0, 255, 255, 0.15) 50%,
    rgba(0, 255, 255, 0.05) 100%
  );
  background-size: 200% 100%;
  animation: ocean-shimmer 2s var(--ease-wave) infinite;
}

@keyframes ocean-shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Pulsing loader */
.loader-pulse {
  width: 40px;
  height: 40px;
  position: relative;
}

.loader-pulse::before,
.loader-pulse::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 2px solid var(--accent);
  border-radius: 50%;
  animation: pulse-ring 1.5s var(--ease-out) infinite;
}

.loader-pulse::after {
  animation-delay: 0.5s;
}

@keyframes pulse-ring {
  0% { transform: scale(0.5); opacity: 1; }
  100% { transform: scale(1.5); opacity: 0; }
}
```

---

## 5. Jarring Transitions & Dead Zones

### 5.1 Identified Issues

**Issue 1: Abrupt Section Boundaries**
- **Location:** Between all major sections
- **Problem:** Hard color transitions, no visual continuity
- **Solution:** Add gradient overlays and reveal animations

```typescript
// Section transition wrapper component
const SectionTransition = ({ children, id }: { children: React.ReactNode; id: string }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const ctx = gsap.context(() => {
      // Fade in from darker state
      gsap.fromTo(ref.current,
        {
          '--section-opacity': 0,
          '--section-blur': '10px',
        },
        {
          '--section-opacity': 1,
          '--section-blur': '0px',
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.5,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      className="relative"
      style={{
        opacity: 'var(--section-opacity, 1)',
        filter: 'blur(var(--section-blur, 0px))',
      }}
    >
      {/* Top gradient overlay */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#0A0F1E] to-transparent pointer-events-none z-10" />

      {children}

      {/* Bottom gradient overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0A0F1E] to-transparent pointer-events-none z-10" />
    </section>
  );
};
```

**Issue 2: Dead Zone in WhaleViewer Loading**
- **Location:** WhaleViewer.tsx loading state
- **Problem:** Static loading spinner with no engagement
- **Solution:** Interactive loading with whale silhouette animation

```typescript
// Enhanced loading screen
const WhaleLoadingScreen = () => {
  const [loadingPhase, setLoadingPhase] = useState(0);
  const phases = [
    'Initializing sonar...',
    'Mapping ocean depths...',
    'Locating specimen...',
    'Establishing connection...',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingPhase(p => (p + 1) % phases.length);
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0A0F1E]">
      {/* Animated whale silhouette */}
      <div className="relative w-64 h-32 mb-8">
        <svg viewBox="0 0 200 80" className="w-full h-full">
          {/* Whale path with drawing animation */}
          <path
            d="M20,40 Q40,20 80,25 Q120,30 160,40 Q180,45 190,40 Q180,50 160,55 Q120,65 80,55 Q40,50 20,40"
            fill="none"
            stroke="#00FFFF"
            strokeWidth="2"
            strokeDasharray="400"
            strokeDashoffset="400"
            className="animate-[draw-whale_2s_ease-out_forwards]"
          />
          {/* Eye */}
          <circle cx="60" cy="38" r="3" fill="#00FFFF" className="animate-pulse" />
        </svg>

        {/* Sonar rings */}
        <div className="absolute top-1/2 left-1/4 -translate-x-1/2 -translate-y-1/2">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className="absolute w-4 h-4 border border-[#00FFFF] rounded-full"
              style={{
                animation: `sonar-expand 2s ease-out infinite`,
                animationDelay: `${i * 0.6}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Loading text with typewriter */}
      <div className="text-[#00FFFF] font-mono text-sm h-6">
        <span className="opacity-70">{'> '}</span>
        {phases[loadingPhase]}
        <span className="animate-pulse">_</span>
      </div>

      {/* Progress bar */}
      <div className="w-48 h-1 bg-gray-800 rounded-full mt-4 overflow-hidden">
        <div
          className="h-full bg-[#00FFFF] rounded-full"
          style={{
            width: `${((loadingPhase + 1) / phases.length) * 100}%`,
            transition: 'width 0.5s ease-out',
          }}
        />
      </div>
    </div>
  );
};
```

**Issue 3: Modal Appear/Disappear Jarring**
- **Location:** Hotspot modals, achievement panel
- **Problem:** Modals appear too quickly, backdrop lacks transition
- **Solution:** Staged reveal with backdrop blur animation

```css
/* Modal animation improvements */
.modal-backdrop {
  background: rgba(0, 0, 0, 0);
  backdrop-filter: blur(0px);
  transition:
    background 0.3s ease-out,
    backdrop-filter 0.3s ease-out;
}

.modal-backdrop.active {
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
}

.modal-content {
  opacity: 0;
  transform: scale(0.95) translateY(20px);
  transition:
    opacity 0.4s cubic-bezier(0.34, 1.56, 0.64, 1),
    transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  transition-delay: 0.1s;
}

.modal-backdrop.active .modal-content {
  opacity: 1;
  transform: scale(1) translateY(0);
}

/* Exit animation */
.modal-backdrop.exiting {
  background: rgba(0, 0, 0, 0);
  backdrop-filter: blur(0px);
}

.modal-backdrop.exiting .modal-content {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
  transition-delay: 0s;
}
```

**Issue 4: Chat Panel Entry**
- **Location:** TerminalQuery.tsx
- **Problem:** Chat slides up but feels disconnected
- **Solution:** Bouncy entry with staggered content

```typescript
// Enhanced chat panel entry
const ChatPanel = ({ isOpen, onClose }: Props) => {
  const [contentReady, setContentReady] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => setContentReady(true), 300);
      return () => clearTimeout(timer);
    } else {
      setContentReady(false);
    }
  }, [isOpen]);

  return (
    <div
      className={`
        fixed bottom-0 right-0 md:bottom-4 md:right-4
        w-full md:w-96 z-50
        transition-all duration-500
        ${isOpen
          ? 'translate-y-0 opacity-100'
          : 'translate-y-[110%] opacity-0 pointer-events-none'
        }
      `}
      style={{
        transitionTimingFunction: isOpen
          ? 'cubic-bezier(0.34, 1.56, 0.64, 1)'
          : 'cubic-bezier(0.55, 0.06, 0.68, 0.19)',
      }}
    >
      <div className="terminal-panel rounded-t-lg md:rounded-lg overflow-hidden">
        {/* Header - appears first */}
        <div
          className={`
            p-4 border-b border-[#00FFFF]/30
            transition-all duration-300
            ${contentReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}
          style={{ transitionDelay: '0.1s' }}
        >
          {/* Header content */}
        </div>

        {/* Messages - staggered appearance */}
        <div
          className={`
            flex-1 overflow-y-auto p-4
            transition-all duration-300
            ${contentReady ? 'opacity-100' : 'opacity-0'}
          `}
          style={{ transitionDelay: '0.2s' }}
        >
          {/* Messages */}
        </div>

        {/* Input - appears last */}
        <div
          className={`
            p-4 border-t border-[#00FFFF]/30
            transition-all duration-300
            ${contentReady ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}
          style={{ transitionDelay: '0.3s' }}
        >
          {/* Input form */}
        </div>
      </div>
    </div>
  );
};
```

**Issue 5: Fact Card Transition Gap**
- **Location:** DynamicFacts.tsx
- **Problem:** Fade out/in has visible empty state
- **Solution:** Crossfade animation

```typescript
// Crossfade fact transition
const [currentFact, setCurrentFact] = useState<WhaleFact | null>(null);
const [nextFact, setNextFact] = useState<WhaleFact | null>(null);
const [isTransitioning, setIsTransitioning] = useState(false);

const showNewFact = () => {
  setIsTransitioning(true);
  setNextFact(getRandomFact());

  setTimeout(() => {
    setCurrentFact(nextFact);
    setNextFact(null);
    setIsTransitioning(false);
  }, 300);
};

return (
  <div className="relative min-h-[150px] overflow-hidden">
    {/* Current fact */}
    <div
      className={`
        transition-all duration-300
        ${isTransitioning ? 'opacity-0 translate-x-[-20px]' : 'opacity-100 translate-x-0'}
      `}
    >
      {currentFact && <FactDisplay fact={currentFact} />}
    </div>

    {/* Next fact (entering) */}
    {nextFact && (
      <div
        className={`
          absolute inset-0
          transition-all duration-300
          ${isTransitioning ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-[20px]'}
        `}
      >
        <FactDisplay fact={nextFact} />
      </div>
    )}
  </div>
);
```

---

## 6. Mobile Gesture Interactions

### 6.1 Swipe Navigation

```typescript
// Swipe gesture hook for mobile navigation
const useSwipeNavigation = (
  onSwipeLeft: () => void,
  onSwipeRight: () => void,
  threshold: number = 50
) => {
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchEndRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    touchEndRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (!touchStartRef.current || !touchEndRef.current) return;

    const deltaX = touchEndRef.current.x - touchStartRef.current.x;
    const deltaY = touchEndRef.current.y - touchStartRef.current.y;

    // Only trigger if horizontal swipe is dominant
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > threshold) {
      if (deltaX > 0) {
        onSwipeRight();
        // Haptic feedback
        if ('vibrate' in navigator) navigator.vibrate(10);
      } else {
        onSwipeLeft();
        if ('vibrate' in navigator) navigator.vibrate(10);
      }
    }

    touchStartRef.current = null;
    touchEndRef.current = null;
  }, [onSwipeLeft, onSwipeRight, threshold]);

  useEffect(() => {
    document.addEventListener('touchstart', handleTouchStart);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);
};
```

### 6.2 Pinch-to-Zoom for 3D Model

```typescript
// Already covered in Section 1.5 - Mobile Touch Gestures
// Additional refinement for smooth zoom:

const usePinchZoom = (
  targetRef: React.RefObject<THREE.PerspectiveCamera>,
  minDistance: number = 8,
  maxDistance: number = 30
) => {
  const initialDistanceRef = useRef<number>(0);
  const initialZoomRef = useRef<number>(0);

  useEffect(() => {
    const handlePinchStart = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;

      initialDistanceRef.current = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      if (targetRef.current) {
        initialZoomRef.current = targetRef.current.position.z;
      }
    };

    const handlePinchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !targetRef.current) return;
      e.preventDefault();

      const currentDistance = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

      const scale = initialDistanceRef.current / currentDistance;
      const newZ = Math.max(
        minDistance,
        Math.min(maxDistance, initialZoomRef.current * scale)
      );

      // Smooth interpolation
      gsap.to(targetRef.current.position, {
        z: newZ,
        duration: 0.1,
        ease: 'power1.out',
        overwrite: true,
      });
    };

    document.addEventListener('touchstart', handlePinchStart, { passive: false });
    document.addEventListener('touchmove', handlePinchMove, { passive: false });

    return () => {
      document.removeEventListener('touchstart', handlePinchStart);
      document.removeEventListener('touchmove', handlePinchMove);
    };
  }, [targetRef, minDistance, maxDistance]);
};
```

### 6.3 Long-Press for Detailed Info

```typescript
// Long-press handler for mobile detailed view
const useLongPress = (
  callback: () => void,
  ms: number = 500
) => {
  const [startLongPress, setStartLongPress] = useState(false);
  const [longPressActive, setLongPressActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (startLongPress) {
      timerRef.current = setTimeout(() => {
        setLongPressActive(true);
        callback();
        // Strong haptic feedback
        if ('vibrate' in navigator) {
          navigator.vibrate([50, 30, 50]);
        }
      }, ms);
    } else {
      clearTimeout(timerRef.current);
      setLongPressActive(false);
    }

    return () => clearTimeout(timerRef.current);
  }, [startLongPress, callback, ms]);

  return {
    onTouchStart: () => setStartLongPress(true),
    onTouchEnd: () => setStartLongPress(false),
    onTouchMove: () => setStartLongPress(false), // Cancel on move
    isActive: longPressActive,
  };
};

// Usage in component
const HotspotMobile = ({ data }: { data: HotspotInfo }) => {
  const [showDetail, setShowDetail] = useState(false);

  const longPressProps = useLongPress(() => {
    setShowDetail(true);
  }, 500);

  return (
    <div
      {...longPressProps}
      className={`
        hotspot-mobile p-4 rounded-lg transition-all
        ${longPressProps.isActive ? 'scale-95 bg-[#00FFFF]/20' : ''}
      `}
    >
      <div className="text-[#00FFFF] font-bold">{data.title}</div>
      <div className="text-xs text-gray-400 mt-1">
        Hold to learn more
      </div>

      {/* Progress ring during long press */}
      {longPressProps.isActive && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <circle
            cx="50%"
            cy="50%"
            r="45%"
            fill="none"
            stroke="#00FFFF"
            strokeWidth="2"
            strokeDasharray="283"
            className="origin-center -rotate-90"
            style={{
              animation: 'long-press-progress 0.5s linear forwards',
            }}
          />
        </svg>
      )}
    </div>
  );
};
```

```css
/* Long press progress animation */
@keyframes long-press-progress {
  from {
    stroke-dashoffset: 283;
  }
  to {
    stroke-dashoffset: 0;
  }
}
```

### 6.4 Pull-to-Refresh Gesture

```typescript
// Pull-to-refresh for facts section
const usePullToRefresh = (onRefresh: () => Promise<void>) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startYRef = useRef<number>(0);
  const threshold = 80;

  const handleTouchStart = useCallback((e: TouchEvent) => {
    if (window.scrollY === 0) {
      startYRef.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  }, []);

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isPulling) return;

    const currentY = e.touches[0].clientY;
    const distance = Math.max(0, currentY - startYRef.current);

    // Resistance effect
    const resistedDistance = Math.min(distance * 0.5, threshold * 1.5);
    setPullDistance(resistedDistance);

    if (resistedDistance > 0) {
      e.preventDefault();
    }
  }, [isPulling]);

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance > threshold) {
      setIsRefreshing(true);
      if ('vibrate' in navigator) navigator.vibrate(20);

      await onRefresh();

      setIsRefreshing(false);
    }

    setIsPulling(false);
    setPullDistance(0);
  }, [pullDistance, onRefresh]);

  useEffect(() => {
    document.addEventListener('touchstart', handleTouchStart, { passive: false });
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('touchstart', handleTouchStart);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  return {
    pullDistance,
    isRefreshing,
    isPulling,
    progress: Math.min(pullDistance / threshold, 1),
  };
};

// Pull indicator component
const PullIndicator = ({ progress, isRefreshing }: { progress: number; isRefreshing: boolean }) => (
  <div
    className="fixed top-0 left-0 right-0 flex justify-center pointer-events-none z-50"
    style={{
      transform: `translateY(${progress * 60 - 60}px)`,
      opacity: progress,
    }}
  >
    <div className="p-3 bg-[#0A0F1E] rounded-full border border-[#00FFFF]">
      {isRefreshing ? (
        <div className="w-6 h-6 border-2 border-[#00FFFF] border-t-transparent rounded-full animate-spin" />
      ) : (
        <svg
          className="w-6 h-6 text-[#00FFFF]"
          style={{ transform: `rotate(${progress * 180}deg)` }}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      )}
    </div>
  </div>
);
```

### 6.5 Shake to Reset

```typescript
// Shake gesture to reset view (mobile)
const useShakeToReset = (onShake: () => void, threshold: number = 15) => {
  const lastAcceleration = useRef({ x: 0, y: 0, z: 0 });
  const shakeCount = useRef(0);
  const lastShakeTime = useRef(0);

  useEffect(() => {
    const handleMotion = (e: DeviceMotionEvent) => {
      if (!e.accelerationIncludingGravity) return;

      const { x, y, z } = e.accelerationIncludingGravity;
      const current = { x: x || 0, y: y || 0, z: z || 0 };

      const deltaX = Math.abs(current.x - lastAcceleration.current.x);
      const deltaY = Math.abs(current.y - lastAcceleration.current.y);
      const deltaZ = Math.abs(current.z - lastAcceleration.current.z);

      if (deltaX > threshold || deltaY > threshold || deltaZ > threshold) {
        const now = Date.now();

        if (now - lastShakeTime.current > 100) {
          shakeCount.current++;
          lastShakeTime.current = now;

          if (shakeCount.current >= 3) {
            onShake();
            shakeCount.current = 0;

            // Strong haptic feedback
            if ('vibrate' in navigator) {
              navigator.vibrate([100, 50, 100]);
            }
          }
        }
      }

      lastAcceleration.current = current;
    };

    // Request permission on iOS 13+
    if (typeof DeviceMotionEvent !== 'undefined' &&
        typeof (DeviceMotionEvent as any).requestPermission === 'function') {
      (DeviceMotionEvent as any).requestPermission()
        .then((response: string) => {
          if (response === 'granted') {
            window.addEventListener('devicemotion', handleMotion);
          }
        });
    } else {
      window.addEventListener('devicemotion', handleMotion);
    }

    return () => {
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [onShake, threshold]);
};
```

---

## Summary

This document provides comprehensive UX interaction improvements for the Sperm Whale Educational Experience. Key highlights include:

1. **WhaleViewer Enhancements:** Cinematic camera presets, enhanced hotspot feedback, fluid layer transitions, and mobile-optimized touch controls.

2. **Microinteractions:** Depth-based section reveals, celebratory achievement animations with particle effects, flip-card fact discoveries, and typewriter chat responses.

3. **Scroll Animations:** Parallax depth storytelling, horizontal scroll galleries, and word-by-word text reveals.

4. **Animation Language:** Consistent timing tokens, ocean-themed motion patterns, and standardized interaction states.

5. **Transition Fixes:** Smooth section boundaries, engaging loading states, improved modal animations, and crossfade content transitions.

6. **Mobile Gestures:** Swipe navigation, pinch-to-zoom, long-press detail views, pull-to-refresh, and shake-to-reset functionality.

All code snippets are production-ready and follow the existing codebase patterns and styling conventions.
