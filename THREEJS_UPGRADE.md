# Three.js Whale Visualization Upgrade Guide

## Executive Summary

This document provides a comprehensive technical review of the WhaleViewer.tsx and related components, with proposals for realistic ocean and creature visualization improvements. The current implementation uses basic procedural geometry with MeshStandardMaterial - this guide outlines specific upgrades for professional-quality rendering.

---

## Table of Contents

1. [Current Implementation Analysis](#1-current-implementation-analysis)
2. [Whale Model Improvements](#2-whale-model-improvements)
3. [Ocean Environment Enhancements](#3-ocean-environment-enhancements)
4. [Performance Optimizations](#4-performance-optimizations)
5. [New Visual Features](#5-new-visual-features)
6. [Working Code Snippets](#6-working-code-snippets-top-3-improvements)

---

## 1. Current Implementation Analysis

### Strengths
- Well-structured React component with proper cleanup
- Good use of refs for Three.js objects
- OrbitControls integration with sensible limits
- Basic lighting setup with ambient, directional, and point lights
- GSAP integration for smooth animations
- Hotspot system for educational content
- Layer toggle system (anatomy, skeleton, vascular, mechanism)

### Identified Performance Issues

```typescript
// ISSUE 1: Geometry creation inside useCallback can cause memory leaks
const createWhaleGeometry = useCallback(() => {
  const group = new THREE.Group();
  // Geometry created here is not cached
  const bodyGeometry = new THREE.SphereGeometry(1.2, 64, 32);
  // ...
}, []);

// ISSUE 2: Particle system uses inefficient per-frame array access
const positions = particlesGeometry.attributes.position.array as Float32Array;
for (let i = 0; i < positions.length; i += 3) {
  positions[i + 1] += 0.005; // This runs every frame
  if (positions[i + 1] > 10) positions[i + 1] = -10;
}

// ISSUE 3: Shadow map size is high for mobile
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;

// ISSUE 4: No geometry disposal tracking for dynamically created meshes
```

### Current Material Limitations
- Basic `MeshStandardMaterial` without texture maps
- No normal mapping for skin detail
- No subsurface scattering for organic appearance
- Single color values without variation

---

## 2. Whale Model Improvements

### 2.1 Realistic Skin Texture System

**Current State:** Flat gray color with roughness/metalness values.

**Proposed Improvement:** Multi-layer texture system with procedural detail.

```typescript
// Texture Generation Approach
interface WhaleTextureConfig {
  baseColor: THREE.Color;
  scarPattern: 'light' | 'medium' | 'heavy';
  wetnessLevel: number; // 0-1
  subsurfaceIntensity: number;
}

// Use canvas-based procedural textures for skin detail
function createWhaleSkinTexture(config: WhaleTextureConfig): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base color gradient
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, '#3a3a3a');
  gradient.addColorStop(0.5, '#4a4a4a');
  gradient.addColorStop(1, '#2a2a2a');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add wrinkle patterns (characteristic of sperm whale skin)
  for (let i = 0; i < 200; i++) {
    ctx.beginPath();
    ctx.strokeStyle = `rgba(30, 30, 30, ${0.1 + Math.random() * 0.2})`;
    ctx.lineWidth = 1 + Math.random() * 3;
    const startX = Math.random() * canvas.width;
    const startY = Math.random() * canvas.height;
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(
      startX + (Math.random() - 0.5) * 100,
      startY + (Math.random() - 0.5) * 50,
      startX + (Math.random() - 0.5) * 200,
      startY + (Math.random() - 0.5) * 100
    );
    ctx.stroke();
  }

  // Add circular sucker scars from squid battles
  if (config.scarPattern !== 'light') {
    const scarCount = config.scarPattern === 'heavy' ? 50 : 25;
    for (let i = 0; i < scarCount; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = 5 + Math.random() * 20;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(80, 80, 80, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  return new THREE.CanvasTexture(canvas);
}
```

### 2.2 Normal Map Generation

**Purpose:** Add surface detail without increasing geometry complexity.

```typescript
function createWhaleNormalMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Base neutral normal (pointing outward: RGB 128, 128, 255)
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add wrinkle normals
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let y = 1; y < canvas.height - 1; y++) {
    for (let x = 1; x < canvas.width - 1; x++) {
      // Create noise-based normal variation
      const noise = (Math.random() - 0.5) * 20;
      const idx = (y * canvas.width + x) * 4;

      // Perturb the normal slightly
      data[idx] = 128 + noise;     // R (X normal)
      data[idx + 1] = 128 + noise * 0.5; // G (Y normal)
      // B stays at 255 for Z
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}
```

### 2.3 Improved Fin and Fluke Geometry

**Current Issue:** Flukes use `ExtrudeGeometry` which creates blocky edges.

**Proposed Solution:** Use subdivision and smooth curves.

```typescript
function createRealisticFluke(): THREE.Mesh {
  // Create a more organic fluke shape using CatmullRomCurve3
  const flukePoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.3, 0.1),
    new THREE.Vector2(0.8, 0.3),
    new THREE.Vector2(1.5, 0.6),
    new THREE.Vector2(2.5, 0.8),
    new THREE.Vector2(3.2, 0.6),
    new THREE.Vector2(3.5, 0.3),
    new THREE.Vector2(3.3, 0),
    new THREE.Vector2(2.8, -0.15),
    new THREE.Vector2(2.0, -0.1),
    new THREE.Vector2(1.0, -0.05),
    new THREE.Vector2(0, 0),
  ];

  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(flukePoints[0].x, flukePoints[0].y);

  // Use smooth curves
  for (let i = 1; i < flukePoints.length - 1; i++) {
    const p0 = flukePoints[i - 1];
    const p1 = flukePoints[i];
    const p2 = flukePoints[i + 1];

    const cp1x = p0.x + (p1.x - p0.x) * 0.5;
    const cp1y = p0.y + (p1.y - p0.y) * 0.5;

    flukeShape.quadraticCurveTo(p1.x, p1.y,
      (p1.x + p2.x) * 0.5,
      (p1.y + p2.y) * 0.5
    );
  }
  flukeShape.closePath();

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 8,
    curveSegments: 24,
  };

  const geometry = new THREE.ExtrudeGeometry(flukeShape, extrudeSettings);
  geometry.center();

  // Apply smooth vertex normals
  geometry.computeVertexNormals();

  return new THREE.Mesh(geometry, createFlukeMaterial());
}

function createFlukeMaterial(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x2a2a2a,
    roughness: 0.5,
    metalness: 0.05,
    side: THREE.DoubleSide,
    flatShading: false,
  });
}
```

### 2.4 Breathing and Movement Animation

**Current State:** Simple sine wave rotation and vertical movement.

**Proposed Enhancement:** Multi-layered organic animation system.

```typescript
interface WhaleAnimationState {
  breathCycle: number;
  swimCycle: number;
  flukePhase: number;
  dorsalRipple: number;
}

function updateWhaleAnimation(
  whaleGroup: THREE.Group,
  meshRefs: MeshRefs,
  state: WhaleAnimationState,
  deltaTime: number
): WhaleAnimationState {
  const newState = { ...state };

  // Breathing cycle (slower, more natural)
  newState.breathCycle += deltaTime * 0.3;
  const breathAmount = Math.sin(newState.breathCycle) * 0.02;

  // Apply breathing to body scale
  if (meshRefs.body) {
    meshRefs.body.scale.y = 1 + breathAmount;
    meshRefs.body.scale.z = 1 + breathAmount * 0.5;
  }

  // Swim cycle with spine undulation
  newState.swimCycle += deltaTime * 0.5;
  const swimUndulation = Math.sin(newState.swimCycle) * 0.05;

  whaleGroup.rotation.y = swimUndulation;
  whaleGroup.position.y = Math.sin(newState.swimCycle * 0.7) * 0.15;

  // Fluke movement (phase offset from body)
  newState.flukePhase += deltaTime * 0.8;
  if (meshRefs.fluke) {
    meshRefs.fluke.rotation.z = Math.sin(newState.flukePhase) * 0.15;
  }

  // Subtle head bobbing
  if (meshRefs.head) {
    meshRefs.head.rotation.z = Math.sin(newState.swimCycle * 0.5) * 0.02;
  }

  // Jaw movement (occasional opening)
  if (meshRefs.jaw) {
    const jawOpen = Math.max(0, Math.sin(newState.breathCycle * 0.2) - 0.8) * 0.3;
    meshRefs.jaw.rotation.x = jawOpen;
  }

  return newState;
}
```

---

## 3. Ocean Environment Enhancements

### 3.1 Underwater Particle System (Enhanced)

**Current State:** Basic `UnderwaterParticles.tsx` with Canvas 2D rendering.

**Proposed Enhancement:** GPU-accelerated Three.js particle system with shaders.

```typescript
// Enhanced particle system using instanced geometry
function createUnderwaterParticleSystem(
  scene: THREE.Scene,
  depth: number,
  particleCount: number = 500
): THREE.Points {
  const positions = new Float32Array(particleCount * 3);
  const sizes = new Float32Array(particleCount);
  const types = new Float32Array(particleCount); // 0: debris, 1: plankton, 2: bubble
  const velocities = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;

    // Random position in view volume
    positions[i3] = (Math.random() - 0.5) * 50;
    positions[i3 + 1] = (Math.random() - 0.5) * 30;
    positions[i3 + 2] = (Math.random() - 0.5) * 50;

    // Size variation
    sizes[i] = 0.02 + Math.random() * 0.08;

    // Type based on depth
    const depthFactor = depth / 3000;
    const rand = Math.random();
    types[i] = depthFactor < 0.3
      ? (rand < 0.5 ? 2 : rand < 0.8 ? 1 : 0) // More bubbles near surface
      : (rand < 0.1 ? 2 : rand < 0.5 ? 1 : 0); // More debris at depth

    // Velocity
    velocities[i3] = (Math.random() - 0.5) * 0.01;
    velocities[i3 + 1] = types[i] === 2 ? 0.02 + Math.random() * 0.03 : (Math.random() - 0.5) * 0.005;
    velocities[i3 + 2] = (Math.random() - 0.5) * 0.01;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('particleType', new THREE.BufferAttribute(types, 1));
  geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      depth: { value: depth },
      cameraPosition: { value: new THREE.Vector3() },
    },
    vertexShader: underwaterParticleVertexShader,
    fragmentShader: underwaterParticleFragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Points(geometry, material);
}

const underwaterParticleVertexShader = `
  attribute float size;
  attribute float particleType;
  attribute vec3 velocity;

  uniform float time;
  uniform float depth;

  varying float vType;
  varying float vAlpha;

  void main() {
    vType = particleType;

    vec3 pos = position;

    // Add wobble motion
    float wobble = sin(time * 2.0 + position.x * 10.0) * 0.1;
    pos.x += wobble;

    // Move particles based on velocity
    pos += velocity * time * 100.0;

    // Wrap around bounds
    pos = mod(pos + 25.0, 50.0) - 25.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Size attenuation
    gl_PointSize = size * (300.0 / -mvPosition.z);

    // Depth-based alpha
    float depthFactor = 1.0 - (depth / 3000.0);
    vAlpha = mix(0.3, 0.8, depthFactor);
  }
`;

const underwaterParticleFragmentShader = `
  varying float vType;
  varying float vAlpha;

  void main() {
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);

    if (dist > 0.5) discard;

    vec3 color;
    float alpha = vAlpha;

    // Color based on particle type
    if (vType < 0.5) {
      // Debris - brownish
      color = vec3(0.4, 0.35, 0.3);
      alpha *= 0.6;
    } else if (vType < 1.5) {
      // Plankton - bioluminescent cyan/green
      color = vec3(0.0, 1.0, 0.8);
      alpha *= (1.0 - dist * 1.5); // Glow falloff
    } else {
      // Bubble - white/cyan
      color = vec3(0.8, 1.0, 1.0);
      alpha *= (1.0 - dist * 2.0);
    }

    gl_FragColor = vec4(color, alpha * (1.0 - dist * 2.0));
  }
`;
```

### 3.2 Caustic Lighting Effects

**Purpose:** Simulate light patterns from water surface refraction.

```typescript
function createCausticEffect(scene: THREE.Scene, camera: THREE.Camera): {
  update: () => void;
  dispose: () => void;
} {
  // Create caustic texture using noise
  const causticCanvas = document.createElement('canvas');
  causticCanvas.width = 512;
  causticCanvas.height = 512;
  const ctx = causticCanvas.getContext('2d')!;

  function generateCausticFrame(time: number) {
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, 512, 512);

    // Draw caustic patterns using overlapping sine waves
    for (let x = 0; x < 512; x += 4) {
      for (let y = 0; y < 512; y += 4) {
        const wave1 = Math.sin((x * 0.02) + time) * Math.cos((y * 0.02) + time * 0.7);
        const wave2 = Math.sin((x * 0.03 + y * 0.01) + time * 1.3);
        const wave3 = Math.cos((x * 0.015 - y * 0.02) + time * 0.9);

        const intensity = (wave1 + wave2 + wave3 + 3) / 6;
        const brightness = Math.floor(intensity * 255);

        ctx.fillStyle = `rgb(${brightness}, ${brightness}, ${Math.floor(brightness * 1.2)})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }

  const causticTexture = new THREE.CanvasTexture(causticCanvas);
  causticTexture.wrapS = THREE.RepeatWrapping;
  causticTexture.wrapT = THREE.RepeatWrapping;

  // Create caustic projector light
  const causticLight = new THREE.SpotLight(0x88ccff, 0.5, 50, Math.PI / 4, 0.5);
  causticLight.position.set(0, 20, 0);
  causticLight.target.position.set(0, 0, 0);
  scene.add(causticLight);
  scene.add(causticLight.target);

  // Apply caustic texture as a light cookie (simulated via post-processing or custom shader)
  const causticMaterial = new THREE.ShaderMaterial({
    uniforms: {
      causticMap: { value: causticTexture },
      time: { value: 0 },
      intensity: { value: 0.3 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldPos;
      void main() {
        vUv = uv;
        vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D causticMap;
      uniform float time;
      uniform float intensity;
      varying vec2 vUv;
      varying vec3 vWorldPos;

      void main() {
        vec2 causticUV = vWorldPos.xz * 0.1 + vec2(time * 0.02);
        vec3 caustic = texture2D(causticMap, causticUV).rgb;
        gl_FragColor = vec4(caustic * intensity, 1.0);
      }
    `,
    transparent: true,
    blending: THREE.AdditiveBlending,
  });

  let time = 0;

  return {
    update: () => {
      time += 0.016;
      generateCausticFrame(time);
      causticTexture.needsUpdate = true;
      (causticMaterial.uniforms.time as THREE.IUniform).value = time;
    },
    dispose: () => {
      causticTexture.dispose();
      causticMaterial.dispose();
      scene.remove(causticLight);
      scene.remove(causticLight.target);
    },
  };
}
```

### 3.3 Depth Fog and Atmosphere

**Current State:** Basic `THREE.Fog` with fixed parameters.

**Proposed Enhancement:** Dynamic exponential fog based on depth.

```typescript
function createDynamicDepthFog(scene: THREE.Scene): {
  update: (depth: number) => void;
} {
  // Use exponential fog for more realistic underwater visibility
  const fog = new THREE.FogExp2(0x001020, 0.02);
  scene.fog = fog;

  return {
    update: (depth: number) => {
      const depthFactor = depth / 3000;

      // Color transitions with depth
      const fogColor = new THREE.Color();
      if (depthFactor < 0.2) {
        // Epipelagic - blue-green
        fogColor.setHSL(0.55, 0.7, 0.15 - depthFactor * 0.3);
      } else if (depthFactor < 0.4) {
        // Mesopelagic - deeper blue
        fogColor.setHSL(0.6, 0.6, 0.08 - depthFactor * 0.1);
      } else {
        // Bathypelagic - near black
        fogColor.setHSL(0.65, 0.4, 0.02);
      }

      scene.background = fogColor;
      fog.color = fogColor;

      // Increase fog density with depth
      fog.density = 0.015 + depthFactor * 0.03;
    },
  };
}
```

### 3.4 Bioluminescent Effects for Deep Sections

**Enhancement to existing `BioluminescentOrbs.tsx`:**

```typescript
interface DeepBioluminescence {
  orbs: THREE.Points;
  flashes: THREE.InstancedMesh;
  update: (time: number, depth: number) => void;
  dispose: () => void;
}

function createDeepBioluminescence(scene: THREE.Scene): DeepBioluminescence {
  const orbCount = 100;
  const flashCount = 20;

  // Create glowing orbs
  const orbGeometry = new THREE.BufferGeometry();
  const orbPositions = new Float32Array(orbCount * 3);
  const orbColors = new Float32Array(orbCount * 3);
  const orbSizes = new Float32Array(orbCount);
  const orbPhases = new Float32Array(orbCount);

  for (let i = 0; i < orbCount; i++) {
    const i3 = i * 3;
    orbPositions[i3] = (Math.random() - 0.5) * 60;
    orbPositions[i3 + 1] = (Math.random() - 0.5) * 40;
    orbPositions[i3 + 2] = (Math.random() - 0.5) * 60;

    // Various bioluminescent colors
    const hue = 0.5 + Math.random() * 0.2; // Cyan to blue-green
    const color = new THREE.Color().setHSL(hue, 1.0, 0.5);
    orbColors[i3] = color.r;
    orbColors[i3 + 1] = color.g;
    orbColors[i3 + 2] = color.b;

    orbSizes[i] = 0.5 + Math.random() * 1.5;
    orbPhases[i] = Math.random() * Math.PI * 2;
  }

  orbGeometry.setAttribute('position', new THREE.BufferAttribute(orbPositions, 3));
  orbGeometry.setAttribute('color', new THREE.BufferAttribute(orbColors, 3));
  orbGeometry.setAttribute('size', new THREE.BufferAttribute(orbSizes, 1));
  orbGeometry.setAttribute('phase', new THREE.BufferAttribute(orbPhases, 1));

  const orbMaterial = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      depthVisibility: { value: 0 },
    },
    vertexShader: `
      attribute float size;
      attribute float phase;
      attribute vec3 color;

      uniform float time;
      uniform float depthVisibility;

      varying vec3 vColor;
      varying float vIntensity;

      void main() {
        vColor = color;

        // Pulsing intensity
        vIntensity = 0.3 + 0.7 * (0.5 + 0.5 * sin(time * 2.0 + phase));
        vIntensity *= depthVisibility;

        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = size * vIntensity * (200.0 / -mvPosition.z);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vIntensity;

      void main() {
        vec2 center = gl_PointCoord - 0.5;
        float dist = length(center);

        if (dist > 0.5) discard;

        // Soft glow falloff
        float glow = 1.0 - pow(dist * 2.0, 1.5);

        gl_FragColor = vec4(vColor * glow, glow * vIntensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
  });

  const orbs = new THREE.Points(orbGeometry, orbMaterial);
  orbs.visible = false;
  scene.add(orbs);

  // Create sudden flash effects using instanced mesh
  const flashGeometry = new THREE.SphereGeometry(0.1, 8, 8);
  const flashMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0,
  });
  const flashes = new THREE.InstancedMesh(flashGeometry, flashMaterial, flashCount);
  flashes.visible = false;
  scene.add(flashes);

  // Initialize flash positions
  const flashData: Array<{ active: boolean; timer: number; position: THREE.Vector3 }> = [];
  for (let i = 0; i < flashCount; i++) {
    flashData.push({
      active: false,
      timer: 0,
      position: new THREE.Vector3(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 50
      ),
    });
  }

  return {
    orbs,
    flashes,
    update: (time: number, depth: number) => {
      // Only visible at depth > 1000m
      const depthVisibility = Math.max(0, Math.min(1, (depth - 1000) / 500));

      orbs.visible = depthVisibility > 0;
      flashes.visible = depthVisibility > 0;

      (orbMaterial.uniforms.time as THREE.IUniform).value = time;
      (orbMaterial.uniforms.depthVisibility as THREE.IUniform).value = depthVisibility;

      // Random flash triggers
      const matrix = new THREE.Matrix4();
      flashData.forEach((flash, i) => {
        if (!flash.active && Math.random() < 0.002 * depthVisibility) {
          flash.active = true;
          flash.timer = 0;
          flash.position.set(
            (Math.random() - 0.5) * 50,
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 50
          );
        }

        if (flash.active) {
          flash.timer += 0.016;
          const scale = Math.sin(flash.timer * 5) * 3 + 0.1;
          matrix.makeTranslation(flash.position.x, flash.position.y, flash.position.z);
          matrix.scale(new THREE.Vector3(scale, scale, scale));
          flashes.setMatrixAt(i, matrix);

          if (flash.timer > 0.6) {
            flash.active = false;
          }
        }
      });
      flashes.instanceMatrix.needsUpdate = true;
    },
    dispose: () => {
      orbGeometry.dispose();
      orbMaterial.dispose();
      flashGeometry.dispose();
      flashMaterial.dispose();
      scene.remove(orbs);
      scene.remove(flashes);
    },
  };
}
```

---

## 4. Performance Optimizations

### 4.1 Level of Detail (LOD) System

```typescript
function createWhaleLOD(): THREE.LOD {
  const lod = new THREE.LOD();

  // High detail (close up)
  const highDetailWhale = createWhaleGeometry(64, 32); // High segment count
  lod.addLevel(highDetailWhale, 0);

  // Medium detail
  const mediumDetailWhale = createWhaleGeometry(32, 16);
  lod.addLevel(mediumDetailWhale, 15);

  // Low detail
  const lowDetailWhale = createWhaleGeometry(16, 8);
  lod.addLevel(lowDetailWhale, 30);

  return lod;
}

function createWhaleGeometry(widthSegments: number, heightSegments: number): THREE.Group {
  const group = new THREE.Group();

  // Body with variable detail
  const bodyGeometry = new THREE.SphereGeometry(1.2, widthSegments, heightSegments);
  bodyGeometry.scale(6, 1, 1.1);

  // ... rest of whale creation with segment parameters

  return group;
}
```

### 4.2 Geometry Caching and Instancing

```typescript
class GeometryCache {
  private static cache: Map<string, THREE.BufferGeometry> = new Map();

  static get(key: string, creator: () => THREE.BufferGeometry): THREE.BufferGeometry {
    if (!this.cache.has(key)) {
      this.cache.set(key, creator());
    }
    return this.cache.get(key)!.clone();
  }

  static dispose(): void {
    this.cache.forEach((geometry) => geometry.dispose());
    this.cache.clear();
  }
}

// Usage
const bodyGeometry = GeometryCache.get('whale-body-high', () => {
  const geo = new THREE.SphereGeometry(1.2, 64, 32);
  geo.scale(6, 1, 1.1);
  return geo;
});
```

### 4.3 Mobile Performance Optimizations

```typescript
function getPerformanceSettings(): PerformanceConfig {
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );

  const gpuTier = detectGPUTier(); // Hypothetical function

  return {
    pixelRatio: isMobile ? Math.min(window.devicePixelRatio, 1.5) : Math.min(window.devicePixelRatio, 2),
    shadowMapSize: isMobile ? 512 : 2048,
    particleCount: isMobile ? 100 : 500,
    antialias: !isMobile,
    lodDistances: isMobile ? [10, 20, 35] : [15, 30, 50],
    enablePostProcessing: !isMobile,
    maxLights: isMobile ? 3 : 6,
  };
}

interface PerformanceConfig {
  pixelRatio: number;
  shadowMapSize: number;
  particleCount: number;
  antialias: boolean;
  lodDistances: number[];
  enablePostProcessing: boolean;
  maxLights: number;
}
```

### 4.4 Render Loop Optimization

```typescript
// Throttled render for non-critical updates
class OptimizedRenderer {
  private renderer: THREE.WebGLRenderer;
  private frameCount = 0;
  private particleUpdateRate = 3; // Update particles every 3 frames

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
  }

  render(
    scene: THREE.Scene,
    camera: THREE.Camera,
    particleSystem: THREE.Points,
    deltaTime: number
  ) {
    this.frameCount++;

    // Update particles less frequently
    if (this.frameCount % this.particleUpdateRate === 0) {
      this.updateParticles(particleSystem, deltaTime * this.particleUpdateRate);
    }

    this.renderer.render(scene, camera);
  }

  private updateParticles(particles: THREE.Points, deltaTime: number) {
    // Batch particle updates
    const positions = particles.geometry.attributes.position.array as Float32Array;
    const velocities = particles.geometry.attributes.velocity?.array as Float32Array;

    if (!velocities) return;

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] += velocities[i] * deltaTime;
      positions[i + 1] += velocities[i + 1] * deltaTime;
      positions[i + 2] += velocities[i + 2] * deltaTime;

      // Wrap bounds
      if (positions[i + 1] > 20) positions[i + 1] = -20;
      if (positions[i + 1] < -20) positions[i + 1] = 20;
    }

    particles.geometry.attributes.position.needsUpdate = true;
  }
}
```

---

## 5. New Visual Features

### 5.1 Echolocation Visualization (Sound Wave Propagation)

```typescript
interface EcholocationVisualization {
  group: THREE.Group;
  emit: (origin: THREE.Vector3, direction: THREE.Vector3) => void;
  update: (deltaTime: number) => void;
  dispose: () => void;
}

function createEcholocationVisualization(scene: THREE.Scene): EcholocationVisualization {
  const group = new THREE.Group();
  scene.add(group);

  const waves: Array<{
    mesh: THREE.Mesh;
    age: number;
    maxAge: number;
    origin: THREE.Vector3;
    direction: THREE.Vector3;
  }> = [];

  // Wave geometry (cone-shaped for directional sonar)
  const waveGeometry = new THREE.ConeGeometry(1, 2, 32, 1, true);
  waveGeometry.rotateX(Math.PI / 2);

  const waveMaterial = new THREE.ShaderMaterial({
    uniforms: {
      progress: { value: 0 },
      color: { value: new THREE.Color(0x00ffff) },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float progress;
      uniform vec3 color;

      varying vec2 vUv;
      varying vec3 vPosition;

      void main() {
        // Circular wave pattern
        float ring = abs(sin(vUv.y * 20.0 - progress * 10.0));
        ring = pow(ring, 4.0);

        // Fade out with distance
        float alpha = (1.0 - progress) * ring * 0.5;

        // Edge fade
        float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
        alpha *= edge;

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return {
    group,
    emit: (origin: THREE.Vector3, direction: THREE.Vector3) => {
      const wave = new THREE.Mesh(waveGeometry.clone(), waveMaterial.clone());
      wave.position.copy(origin);
      wave.lookAt(origin.clone().add(direction));
      group.add(wave);

      waves.push({
        mesh: wave,
        age: 0,
        maxAge: 2,
        origin: origin.clone(),
        direction: direction.clone(),
      });
    },
    update: (deltaTime: number) => {
      waves.forEach((wave, index) => {
        wave.age += deltaTime;
        const progress = wave.age / wave.maxAge;

        // Expand wave
        const scale = 1 + progress * 15;
        wave.mesh.scale.set(scale, scale, scale * 2);

        // Move wave forward
        wave.mesh.position.addScaledVector(wave.direction, deltaTime * 10);

        // Update shader
        const material = wave.mesh.material as THREE.ShaderMaterial;
        material.uniforms.progress.value = progress;

        if (wave.age >= wave.maxAge) {
          group.remove(wave.mesh);
          wave.mesh.geometry.dispose();
          (wave.mesh.material as THREE.Material).dispose();
          waves.splice(index, 1);
        }
      });
    },
    dispose: () => {
      waves.forEach((wave) => {
        group.remove(wave.mesh);
        wave.mesh.geometry.dispose();
        (wave.mesh.material as THREE.Material).dispose();
      });
      scene.remove(group);
    },
  };
}

// Click train visualization (rapid clicks during hunting)
function createClickTrain(echoViz: EcholocationVisualization, whalePosition: THREE.Vector3) {
  let clickInterval: number | null = null;
  let clickRate = 2; // clicks per second

  return {
    startHunting: (targetDirection: THREE.Vector3) => {
      clickRate = 2;
      if (clickInterval) clearInterval(clickInterval);

      clickInterval = window.setInterval(() => {
        echoViz.emit(whalePosition.clone().add(new THREE.Vector3(7, 0, 0)), targetDirection);

        // Accelerate click rate (hunting buzz)
        clickRate = Math.min(clickRate * 1.1, 30);
      }, 1000 / clickRate);
    },
    stopHunting: () => {
      if (clickInterval) {
        clearInterval(clickInterval);
        clickInterval = null;
      }
      clickRate = 2;
    },
    getClickRate: () => clickRate,
  };
}
```

### 5.2 Squid Encounter Mini-Visualization

```typescript
interface SquidEncounter {
  group: THREE.Group;
  squid: THREE.Group;
  isActive: boolean;
  start: () => void;
  update: (deltaTime: number) => void;
  end: () => void;
  dispose: () => void;
}

function createSquidEncounter(scene: THREE.Scene, whalePosition: THREE.Vector3): SquidEncounter {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  // Create simplified giant squid
  const squid = createGiantSquid();
  group.add(squid);

  let encounterPhase: 'approach' | 'battle' | 'retreat' = 'approach';
  let phaseTime = 0;
  let tentaclePhase = 0;

  function createGiantSquid(): THREE.Group {
    const squidGroup = new THREE.Group();

    // Mantle (body)
    const mantleGeometry = new THREE.ConeGeometry(0.8, 3, 16);
    const mantleMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.7,
      metalness: 0.1,
    });
    const mantle = new THREE.Mesh(mantleGeometry, mantleMaterial);
    mantle.rotation.x = Math.PI / 2;
    mantle.position.z = -1.5;
    squidGroup.add(mantle);

    // Head
    const headGeometry = new THREE.SphereGeometry(0.9, 16, 16);
    headGeometry.scale(1, 0.8, 1.2);
    const head = new THREE.Mesh(headGeometry, mantleMaterial);
    squidGroup.add(head);

    // Eyes (large, characteristic of giant squid)
    const eyeGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.5, 0, 0.6);
    squidGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.5, 0, 0.6);
    squidGroup.add(rightEye);

    // Tentacles (8 arms + 2 feeding tentacles)
    const tentacleMaterial = new THREE.MeshStandardMaterial({
      color: 0xa0522d,
      roughness: 0.6,
    });

    for (let i = 0; i < 10; i++) {
      const isFeeding = i >= 8;
      const length = isFeeding ? 8 : 4;
      const segments = 20;

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, length * 0.3),
        new THREE.Vector3(0, 0, length * 0.6),
        new THREE.Vector3(0, 0, length),
      ]);

      const tentacleGeometry = new THREE.TubeGeometry(curve, segments, isFeeding ? 0.1 : 0.15, 8, false);
      const tentacle = new THREE.Mesh(tentacleGeometry, tentacleMaterial);

      const angle = (i / 10) * Math.PI * 2;
      tentacle.rotation.y = angle;
      tentacle.position.set(Math.cos(angle) * 0.3, Math.sin(angle) * 0.3, 0.8);
      tentacle.userData.baseAngle = angle;
      tentacle.userData.isFeeding = isFeeding;

      squidGroup.add(tentacle);
    }

    return squidGroup;
  }

  return {
    group,
    squid,
    isActive: false,
    start: () => {
      group.visible = true;
      group.position.copy(whalePosition).add(new THREE.Vector3(15, 0, 5));
      encounterPhase = 'approach';
      phaseTime = 0;
    },
    update: (deltaTime: number) => {
      if (!group.visible) return;

      phaseTime += deltaTime;
      tentaclePhase += deltaTime * 3;

      // Animate tentacles
      squid.children.forEach((child) => {
        if (child.userData.baseAngle !== undefined) {
          const wobble = Math.sin(tentaclePhase + child.userData.baseAngle * 2) * 0.2;
          child.rotation.x = wobble;
          child.rotation.z = Math.cos(tentaclePhase + child.userData.baseAngle) * 0.1;
        }
      });

      switch (encounterPhase) {
        case 'approach':
          // Squid approaches whale
          group.position.lerp(whalePosition.clone().add(new THREE.Vector3(8, 0, 2)), deltaTime * 0.5);
          group.lookAt(whalePosition);

          if (phaseTime > 3) {
            encounterPhase = 'battle';
            phaseTime = 0;
          }
          break;

        case 'battle':
          // Squid wraps tentacles, whale rotates
          group.position.lerp(whalePosition.clone().add(new THREE.Vector3(5, 0, 0)), deltaTime * 2);
          group.rotation.z = Math.sin(phaseTime * 4) * 0.3;

          if (phaseTime > 5) {
            encounterPhase = 'retreat';
            phaseTime = 0;
          }
          break;

        case 'retreat':
          // Squid retreats
          const retreatDir = new THREE.Vector3(-1, -0.3, 0.5).normalize();
          group.position.addScaledVector(retreatDir, deltaTime * 5);
          group.rotation.z *= 0.95;

          if (phaseTime > 3) {
            group.visible = false;
          }
          break;
      }
    },
    end: () => {
      group.visible = false;
    },
    dispose: () => {
      scene.remove(group);
      squid.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
      });
    },
  };
}
```

### 5.3 Spermaceti Organ Mechanism Animation

```typescript
interface SpermacetiAnimation {
  group: THREE.Group;
  setTemperature: (temp: number) => void;
  setPhase: (phase: 'resting' | 'diving' | 'hunting' | 'surfacing') => void;
  update: (deltaTime: number) => void;
  dispose: () => void;
}

function createSpermacetiAnimation(scene: THREE.Scene): SpermacetiAnimation {
  const group = new THREE.Group();
  scene.add(group);

  // Spermaceti organ (upper chamber)
  const organGeometry = new THREE.SphereGeometry(1, 32, 32);
  organGeometry.scale(2.5, 0.8, 0.8);

  const organMaterial = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      temperature: { value: 15 }, // Water temp in Celsius
      phase: { value: 0 }, // 0: liquid, 1: solidifying, 2: solid
      flowDirection: { value: 1 }, // 1: forward (diving), -1: backward (surfacing)
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        vUv = uv;
        vNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float temperature;
      uniform float phase;
      uniform float flowDirection;

      varying vec2 vUv;
      varying vec3 vNormal;

      void main() {
        // Base color transitions: liquid (yellow) -> transitioning (cyan) -> solid (white)
        vec3 liquidColor = vec3(1.0, 0.9, 0.2);
        vec3 transitionColor = vec3(0.0, 1.0, 1.0);
        vec3 solidColor = vec3(1.0, 1.0, 1.0);

        vec3 color;
        if (phase < 0.5) {
          color = mix(liquidColor, transitionColor, phase * 2.0);
        } else {
          color = mix(transitionColor, solidColor, (phase - 0.5) * 2.0);
        }

        // Flow visualization
        float flow = sin(vUv.x * 10.0 + time * flowDirection * 2.0) * 0.5 + 0.5;
        flow = mix(0.7, 1.0, flow);
        color *= flow;

        // Fresnel effect for subsurface look
        float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
        color = mix(color, vec3(1.0), fresnel * 0.3);

        // Emissive glow based on temperature
        float glow = mix(0.4, 0.1, phase);

        gl_FragColor = vec4(color, 0.8);
      }
    `,
    transparent: true,
  });

  const organ = new THREE.Mesh(organGeometry, organMaterial);
  organ.position.set(0, 0.7, 0);
  group.add(organ);

  // Junk (lower chamber - segmented)
  const junkSegments: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const segmentGeometry = new THREE.SphereGeometry(0.4 - i * 0.05, 16, 16);
    segmentGeometry.scale(1.5, 1, 1);

    const segmentMaterial = new THREE.MeshStandardMaterial({
      color: 0xcccc00,
      transparent: true,
      opacity: 0.6,
      emissive: 0x444400,
      emissiveIntensity: 0.3,
    });

    const segment = new THREE.Mesh(segmentGeometry, segmentMaterial);
    segment.position.set(0.5 - i * 0.6, -0.3, 0);
    group.add(segment);
    junkSegments.push(segment);
  }

  // Phonic lips (click generator)
  const lipsGeometry = new THREE.TorusGeometry(0.2, 0.05, 8, 16);
  const lipsMaterial = new THREE.MeshBasicMaterial({
    color: 0xff00ff,
    transparent: true,
    opacity: 0.8,
  });
  const lips = new THREE.Mesh(lipsGeometry, lipsMaterial);
  lips.position.set(1.5, 0.2, 0);
  lips.rotation.y = Math.PI / 2;
  group.add(lips);

  // Click wave emitter
  const clickWaves: THREE.Mesh[] = [];
  const clickWaveGeometry = new THREE.RingGeometry(0.1, 0.15, 32);
  const clickWaveMaterial = new THREE.MeshBasicMaterial({
    color: 0x00ffff,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
  });

  let currentPhase: 'resting' | 'diving' | 'hunting' | 'surfacing' = 'resting';
  let clickTimer = 0;
  let clickRate = 0.5; // clicks per second

  return {
    group,
    setTemperature: (temp: number) => {
      // Calculate phase based on temperature
      // Spermaceti melts around 30-35C, solidifies around 28-31C
      let phase: number;
      if (temp > 30) phase = 0; // Liquid
      else if (temp > 25) phase = 0.5; // Transitioning
      else phase = 1; // Solid

      organMaterial.uniforms.temperature.value = temp;
      organMaterial.uniforms.phase.value = phase;

      // Update junk segments
      junkSegments.forEach((segment, i) => {
        const mat = segment.material as THREE.MeshStandardMaterial;
        const segmentPhase = Math.max(0, Math.min(1, phase - i * 0.1));
        mat.color.setHSL(0.15 - segmentPhase * 0.1, 1, 0.4 + segmentPhase * 0.3);
        mat.emissiveIntensity = 0.3 - segmentPhase * 0.2;
      });
    },
    setPhase: (phase) => {
      currentPhase = phase;

      switch (phase) {
        case 'diving':
          organMaterial.uniforms.flowDirection.value = -1; // Backward flow (cooling)
          clickRate = 2;
          break;
        case 'hunting':
          organMaterial.uniforms.flowDirection.value = 0;
          clickRate = 10; // Fast clicking
          break;
        case 'surfacing':
          organMaterial.uniforms.flowDirection.value = 1; // Forward flow (warming)
          clickRate = 0.5;
          break;
        default:
          organMaterial.uniforms.flowDirection.value = 0;
          clickRate = 0.5;
      }
    },
    update: (deltaTime: number) => {
      organMaterial.uniforms.time.value += deltaTime;

      // Emit click waves
      clickTimer += deltaTime;
      if (clickTimer > 1 / clickRate) {
        clickTimer = 0;

        const wave = new THREE.Mesh(clickWaveGeometry.clone(), clickWaveMaterial.clone());
        wave.position.copy(lips.position);
        wave.rotation.y = Math.PI / 2;
        wave.userData.age = 0;
        group.add(wave);
        clickWaves.push(wave);

        // Flash lips
        lipsMaterial.opacity = 1;
        setTimeout(() => { lipsMaterial.opacity = 0.8; }, 50);
      }

      // Update click waves
      clickWaves.forEach((wave, index) => {
        wave.userData.age += deltaTime;
        const scale = 1 + wave.userData.age * 5;
        wave.scale.set(scale, scale, 1);
        (wave.material as THREE.MeshBasicMaterial).opacity = 0.5 * (1 - wave.userData.age / 2);

        if (wave.userData.age > 2) {
          group.remove(wave);
          wave.geometry.dispose();
          (wave.material as THREE.Material).dispose();
          clickWaves.splice(index, 1);
        }
      });
    },
    dispose: () => {
      scene.remove(group);
      organ.geometry.dispose();
      organMaterial.dispose();
      junkSegments.forEach((segment) => {
        segment.geometry.dispose();
        (segment.material as THREE.Material).dispose();
      });
      lips.geometry.dispose();
      lipsMaterial.dispose();
      clickWaves.forEach((wave) => {
        wave.geometry.dispose();
        (wave.material as THREE.Material).dispose();
      });
    },
  };
}
```

---

## 6. Working Code Snippets (Top 3 Improvements)

### Implementation 1: Enhanced Whale Skin Material with Procedural Texture

This complete implementation creates realistic whale skin with wrinkles and squid scars:

```typescript
// File: app/components/three/WhaleSkinMaterial.ts

import * as THREE from 'three';

export interface WhaleSkinConfig {
  baseColor?: number;
  scarDensity?: 'none' | 'light' | 'medium' | 'heavy';
  wetness?: number;
  normalIntensity?: number;
}

export function createWhaleSkinMaterial(config: WhaleSkinConfig = {}): THREE.MeshStandardMaterial {
  const {
    baseColor = 0x3a3a3a,
    scarDensity = 'medium',
    wetness = 0.7,
    normalIntensity = 0.8,
  } = config;

  // Create diffuse texture
  const diffuseTexture = createWhaleDiffuseTexture(baseColor, scarDensity);

  // Create normal map
  const normalTexture = createWhaleNormalTexture(normalIntensity);

  // Create roughness map (wet areas are smoother)
  const roughnessTexture = createWhaleRoughnessTexture(wetness);

  const material = new THREE.MeshStandardMaterial({
    map: diffuseTexture,
    normalMap: normalTexture,
    normalScale: new THREE.Vector2(normalIntensity, normalIntensity),
    roughnessMap: roughnessTexture,
    roughness: 0.7,
    metalness: 0.05,
    envMapIntensity: 0.3,
  });

  return material;
}

function createWhaleDiffuseTexture(baseColor: number, scarDensity: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  // Convert base color to RGB
  const color = new THREE.Color(baseColor);
  const r = Math.floor(color.r * 255);
  const g = Math.floor(color.g * 255);
  const b = Math.floor(color.b * 255);

  // Base gradient (darker on belly, lighter on top)
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, `rgb(${r + 20}, ${g + 20}, ${b + 20})`);
  gradient.addColorStop(0.3, `rgb(${r}, ${g}, ${b})`);
  gradient.addColorStop(0.7, `rgb(${r - 10}, ${g - 10}, ${b - 10})`);
  gradient.addColorStop(1, `rgb(${r - 20}, ${g - 20}, ${b - 20})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add natural skin wrinkles
  ctx.strokeStyle = `rgba(${r - 30}, ${g - 30}, ${b - 30}, 0.3)`;
  for (let i = 0; i < 300; i++) {
    ctx.beginPath();
    ctx.lineWidth = 0.5 + Math.random() * 2;
    const startX = Math.random() * canvas.width;
    const startY = Math.random() * canvas.height;
    ctx.moveTo(startX, startY);

    // Create natural wavy wrinkle lines
    let x = startX;
    let y = startY;
    const length = 20 + Math.random() * 80;
    const angle = Math.random() * Math.PI * 2;

    for (let j = 0; j < 5; j++) {
      x += Math.cos(angle + Math.random() * 0.5) * (length / 5);
      y += Math.sin(angle + Math.random() * 0.5) * (length / 5);
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Add squid battle scars (circular sucker marks)
  const scarCounts: Record<string, number> = {
    none: 0,
    light: 15,
    medium: 40,
    heavy: 80,
  };
  const scarCount = scarCounts[scarDensity] || 40;

  for (let i = 0; i < scarCount; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 5 + Math.random() * 25;

    // Outer ring
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${r + 30}, ${g + 30}, ${b + 30}, ${0.2 + Math.random() * 0.3})`;
    ctx.lineWidth = 2 + Math.random() * 3;
    ctx.stroke();

    // Inner discoloration
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.7, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r + 15}, ${g + 15}, ${b + 15}, 0.2)`;
    ctx.fill();
  }

  // Add colossal squid hook scars (linear marks)
  for (let i = 0; i < scarCount / 4; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const length = 30 + Math.random() * 60;
    const angle = Math.random() * Math.PI;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    ctx.strokeStyle = `rgba(${r + 40}, ${g + 40}, ${b + 40}, 0.3)`;
    ctx.lineWidth = 2 + Math.random() * 4;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);

  return texture;
}

function createWhaleNormalTexture(intensity: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Base normal (pointing outward: RGB 128, 128, 255)
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Generate Perlin-like noise for surface detail
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const idx = (y * canvas.width + x) * 4;

      // Multi-octave noise for natural surface
      const noise1 = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 10;
      const noise2 = Math.sin(x * 0.3 + y * 0.2) * 5;
      const noise3 = (Math.random() - 0.5) * 5;

      const totalNoise = (noise1 + noise2 + noise3) * intensity;

      data[idx] = 128 + totalNoise;     // R (X normal)
      data[idx + 1] = 128 + totalNoise * 0.5; // G (Y normal)
      // B stays at 255 for Z
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);

  return texture;
}

function createWhaleRoughnessTexture(wetness: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base roughness (grayscale: black = smooth, white = rough)
  const baseRoughness = Math.floor((1 - wetness) * 255 * 0.7 + 80);
  ctx.fillStyle = `rgb(${baseRoughness}, ${baseRoughness}, ${baseRoughness})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Add variation
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const radius = 10 + Math.random() * 40;
    const variation = (Math.random() - 0.5) * 40;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    const value = Math.max(0, Math.min(255, baseRoughness + variation));
    gradient.addColorStop(0, `rgb(${value}, ${value}, ${value})`);
    gradient.addColorStop(1, `rgb(${baseRoughness}, ${baseRoughness}, ${baseRoughness})`);

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;

  return texture;
}

// Usage in WhaleViewer.tsx:
// import { createWhaleSkinMaterial } from './three/WhaleSkinMaterial';
// const bodyMaterial = createWhaleSkinMaterial({ scarDensity: 'medium', wetness: 0.8 });
```

### Implementation 2: Volumetric Light Rays (God Rays) Effect

This creates realistic underwater light shafts:

```typescript
// File: app/components/three/UnderwaterLightRays.ts

import * as THREE from 'three';

export interface LightRayConfig {
  rayCount?: number;
  intensity?: number;
  color?: THREE.Color;
  depth?: number;
}

export class UnderwaterLightRays {
  private group: THREE.Group;
  private rays: THREE.Mesh[] = [];
  private time = 0;
  private config: Required<LightRayConfig>;

  constructor(scene: THREE.Scene, config: LightRayConfig = {}) {
    this.config = {
      rayCount: config.rayCount ?? 8,
      intensity: config.intensity ?? 0.3,
      color: config.color ?? new THREE.Color(0x88ccff),
      depth: config.depth ?? 0,
    };

    this.group = new THREE.Group();
    scene.add(this.group);

    this.createRays();
  }

  private createRays(): void {
    const rayMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        intensity: { value: this.config.intensity },
        color: { value: this.config.color },
        depthFade: { value: 1 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying float vY;

        void main() {
          vUv = uv;
          vY = position.y;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform float intensity;
        uniform vec3 color;
        uniform float depthFade;

        varying vec2 vUv;
        varying float vY;

        void main() {
          // Vertical gradient (stronger at top)
          float verticalFade = 1.0 - vUv.y;
          verticalFade = pow(verticalFade, 2.0);

          // Horizontal gradient (fade at edges)
          float horizontalFade = 1.0 - abs(vUv.x - 0.5) * 2.0;
          horizontalFade = pow(horizontalFade, 1.5);

          // Animated caustic pattern
          float caustic = sin(vUv.x * 30.0 + time * 0.5) * 0.5 + 0.5;
          caustic *= sin(vUv.y * 20.0 - time * 0.3) * 0.5 + 0.5;
          caustic = pow(caustic, 3.0);

          // Combine all effects
          float alpha = verticalFade * horizontalFade * intensity * depthFade;
          alpha += caustic * 0.1 * depthFade;

          // Soft edges
          alpha *= smoothstep(0.0, 0.1, vUv.x) * smoothstep(1.0, 0.9, vUv.x);

          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < this.config.rayCount; i++) {
      // Create cone-shaped ray geometry
      const rayGeometry = new THREE.ConeGeometry(2 + Math.random() * 3, 30, 4, 1, true);
      rayGeometry.rotateX(Math.PI);

      const ray = new THREE.Mesh(rayGeometry, rayMaterial.clone());

      // Random position and rotation
      ray.position.set(
        (Math.random() - 0.5) * 40,
        15,
        (Math.random() - 0.5) * 40
      );
      ray.rotation.z = (Math.random() - 0.5) * 0.3;
      ray.rotation.x = (Math.random() - 0.5) * 0.2;

      // Store animation parameters
      ray.userData.baseRotationZ = ray.rotation.z;
      ray.userData.baseRotationX = ray.rotation.x;
      ray.userData.phase = Math.random() * Math.PI * 2;
      ray.userData.swaySpeed = 0.2 + Math.random() * 0.3;

      this.rays.push(ray);
      this.group.add(ray);
    }
  }

  public update(deltaTime: number): void {
    this.time += deltaTime;

    this.rays.forEach((ray) => {
      // Gentle swaying motion
      const sway = Math.sin(this.time * ray.userData.swaySpeed + ray.userData.phase);
      ray.rotation.z = ray.userData.baseRotationZ + sway * 0.1;
      ray.rotation.x = ray.userData.baseRotationX + Math.cos(this.time * ray.userData.swaySpeed * 0.7) * 0.05;

      // Update shader time
      const material = ray.material as THREE.ShaderMaterial;
      material.uniforms.time.value = this.time;
    });
  }

  public setDepth(depth: number): void {
    // Fade out light rays as depth increases
    const depthFade = Math.max(0, 1 - depth / 500); // Fully faded by 500m

    this.rays.forEach((ray) => {
      const material = ray.material as THREE.ShaderMaterial;
      material.uniforms.depthFade.value = depthFade;
    });

    this.group.visible = depthFade > 0.01;
  }

  public setIntensity(intensity: number): void {
    this.config.intensity = intensity;
    this.rays.forEach((ray) => {
      const material = ray.material as THREE.ShaderMaterial;
      material.uniforms.intensity.value = intensity;
    });
  }

  public dispose(): void {
    this.rays.forEach((ray) => {
      ray.geometry.dispose();
      (ray.material as THREE.Material).dispose();
    });
    this.group.parent?.remove(this.group);
  }
}

// Usage in WhaleViewer.tsx:
// const lightRays = new UnderwaterLightRays(scene, { rayCount: 10, intensity: 0.4 });
// In animation loop: lightRays.update(deltaTime);
// When depth changes: lightRays.setDepth(currentDepth);
```

### Implementation 3: Organic Whale Animation System

This creates natural, breathing whale movement:

```typescript
// File: app/components/three/WhaleAnimationSystem.ts

import * as THREE from 'three';
import gsap from 'gsap';

export interface WhaleMeshRefs {
  body?: THREE.Mesh;
  head?: THREE.Mesh;
  jaw?: THREE.Mesh;
  flukeLeft?: THREE.Mesh;
  flukeRight?: THREE.Mesh;
  finLeft?: THREE.Mesh;
  finRight?: THREE.Mesh;
  dorsal?: THREE.Mesh;
}

export interface WhaleAnimationConfig {
  breathingRate?: number; // breaths per minute
  swimSpeed?: number; // 0-1
  isHunting?: boolean;
  isResting?: boolean;
}

export class WhaleAnimationSystem {
  private meshRefs: WhaleMeshRefs;
  private whaleGroup: THREE.Group;
  private config: Required<WhaleAnimationConfig>;

  // Animation state
  private breathPhase = 0;
  private swimPhase = 0;
  private flukePhase = 0;
  private finPhase = 0;
  private jawPhase = 0;

  // Original transforms for reference
  private originalPositions: Map<string, THREE.Vector3> = new Map();
  private originalRotations: Map<string, THREE.Euler> = new Map();
  private originalScales: Map<string, THREE.Vector3> = new Map();

  constructor(
    whaleGroup: THREE.Group,
    meshRefs: WhaleMeshRefs,
    config: WhaleAnimationConfig = {}
  ) {
    this.whaleGroup = whaleGroup;
    this.meshRefs = meshRefs;
    this.config = {
      breathingRate: config.breathingRate ?? 4, // 4 breaths per minute at rest
      swimSpeed: config.swimSpeed ?? 0.5,
      isHunting: config.isHunting ?? false,
      isResting: config.isResting ?? false,
    };

    this.storeOriginalTransforms();
  }

  private storeOriginalTransforms(): void {
    Object.entries(this.meshRefs).forEach(([key, mesh]) => {
      if (mesh) {
        this.originalPositions.set(key, mesh.position.clone());
        this.originalRotations.set(key, mesh.rotation.clone());
        this.originalScales.set(key, mesh.scale.clone());
      }
    });

    this.originalPositions.set('group', this.whaleGroup.position.clone());
    this.originalRotations.set('group', this.whaleGroup.rotation.clone());
  }

  public update(deltaTime: number): void {
    const breathFreq = (this.config.breathingRate / 60) * Math.PI * 2;
    const swimFreq = this.config.swimSpeed * 2;

    // Update phases
    this.breathPhase += deltaTime * breathFreq;
    this.swimPhase += deltaTime * swimFreq;
    this.flukePhase += deltaTime * swimFreq * 1.2;
    this.finPhase += deltaTime * swimFreq * 0.8;

    if (this.config.isResting) {
      this.updateRestingAnimation(deltaTime);
    } else if (this.config.isHunting) {
      this.updateHuntingAnimation(deltaTime);
    } else {
      this.updateSwimmingAnimation(deltaTime);
    }
  }

  private updateSwimmingAnimation(deltaTime: number): void {
    const { body, head, jaw, flukeLeft, flukeRight, finLeft, finRight, dorsal } = this.meshRefs;

    // Breathing - subtle body expansion
    const breathAmount = Math.sin(this.breathPhase) * 0.015;
    if (body) {
      const origScale = this.originalScales.get('body')!;
      body.scale.y = origScale.y * (1 + breathAmount);
      body.scale.z = origScale.z * (1 + breathAmount * 0.5);
    }

    // Swimming undulation - spine wave from head to tail
    const spineWave = Math.sin(this.swimPhase) * 0.03;
    this.whaleGroup.rotation.y = spineWave;

    // Vertical bobbing
    const origGroupPos = this.originalPositions.get('group')!;
    this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.7) * 0.1;

    // Head subtle movement
    if (head) {
      const origRot = this.originalRotations.get('head')!;
      head.rotation.z = origRot.z + Math.sin(this.swimPhase * 0.5) * 0.01;
      head.rotation.y = origRot.y + Math.sin(this.swimPhase * 0.3) * 0.005;
    }

    // Fluke propulsion (main swimming motion)
    const flukeAngle = Math.sin(this.flukePhase) * 0.12 * this.config.swimSpeed;
    if (flukeLeft && flukeRight) {
      const origLeftRot = this.originalRotations.get('flukeLeft');
      const origRightRot = this.originalRotations.get('flukeRight');

      if (origLeftRot) {
        flukeLeft.rotation.z = origLeftRot.z + flukeAngle;
      }
      if (origRightRot) {
        flukeRight.rotation.z = origRightRot.z - flukeAngle;
      }
    }

    // Pectoral fins - stabilization movement
    const finAngle = Math.sin(this.finPhase) * 0.05;
    if (finLeft) {
      const origRot = this.originalRotations.get('finLeft');
      if (origRot) {
        finLeft.rotation.z = origRot.z + finAngle;
        finLeft.rotation.x = origRot.x + Math.cos(this.finPhase) * 0.03;
      }
    }
    if (finRight) {
      const origRot = this.originalRotations.get('finRight');
      if (origRot) {
        finRight.rotation.z = origRot.z - finAngle;
        finRight.rotation.x = origRot.x + Math.cos(this.finPhase) * 0.03;
      }
    }
  }

  private updateRestingAnimation(deltaTime: number): void {
    // Slower, minimal movement when resting
    const slowBreath = Math.sin(this.breathPhase * 0.5) * 0.02;

    if (this.meshRefs.body) {
      const origScale = this.originalScales.get('body')!;
      this.meshRefs.body.scale.y = origScale.y * (1 + slowBreath);
    }

    // Very gentle drift
    const origGroupPos = this.originalPositions.get('group')!;
    this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.2) * 0.05;
    this.whaleGroup.rotation.y = Math.sin(this.swimPhase * 0.1) * 0.01;
  }

  private updateHuntingAnimation(deltaTime: number): void {
    // More active, aggressive movement
    const { body, head, jaw, flukeLeft, flukeRight } = this.meshRefs;

    // Faster breathing
    const breathAmount = Math.sin(this.breathPhase * 1.5) * 0.02;
    if (body) {
      const origScale = this.originalScales.get('body')!;
      body.scale.y = origScale.y * (1 + breathAmount);
    }

    // More pronounced swimming motion
    const spineWave = Math.sin(this.swimPhase * 1.5) * 0.05;
    this.whaleGroup.rotation.y = spineWave;

    // Forward surge movement
    const origGroupPos = this.originalPositions.get('group')!;
    this.whaleGroup.position.z = origGroupPos.z + Math.sin(this.swimPhase) * 0.2;
    this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.8) * 0.15;

    // Active fluke movement
    const flukeAngle = Math.sin(this.flukePhase * 1.5) * 0.2;
    if (flukeLeft && flukeRight) {
      const origLeftRot = this.originalRotations.get('flukeLeft');
      const origRightRot = this.originalRotations.get('flukeRight');

      if (origLeftRot) flukeLeft.rotation.z = origLeftRot.z + flukeAngle;
      if (origRightRot) flukeRight.rotation.z = origRightRot.z - flukeAngle;
    }

    // Jaw opening during terminal buzz
    this.jawPhase += deltaTime * 0.5;
    if (jaw && Math.sin(this.jawPhase) > 0.8) {
      const origRot = this.originalRotations.get('jaw');
      if (origRot) {
        const jawOpen = (Math.sin(this.jawPhase) - 0.8) * 0.5 * 0.15;
        jaw.rotation.x = origRot.x + jawOpen;
      }
    }
  }

  // Trigger special animations
  public playBreachAnimation(): gsap.core.Timeline {
    const tl = gsap.timeline();
    const origPos = this.originalPositions.get('group')!;
    const origRot = this.originalRotations.get('group')!;

    tl.to(this.whaleGroup.position, {
      y: origPos.y + 8,
      z: origPos.z + 3,
      duration: 1.5,
      ease: 'power2.out',
    })
    .to(this.whaleGroup.rotation, {
      x: -0.5,
      duration: 1.5,
      ease: 'power2.out',
    }, '<')
    .to(this.whaleGroup.position, {
      y: origPos.y,
      duration: 2,
      ease: 'power2.in',
    })
    .to(this.whaleGroup.rotation, {
      x: origRot.x,
      duration: 2,
      ease: 'power2.in',
    }, '<');

    return tl;
  }

  public playDiveAnimation(): gsap.core.Timeline {
    const tl = gsap.timeline();
    const origPos = this.originalPositions.get('group')!;

    // Characteristic "flukes up" dive
    tl.to(this.whaleGroup.rotation, {
      x: 0.8, // Nose down
      duration: 2,
      ease: 'power1.inOut',
    })
    .to(this.whaleGroup.position, {
      y: origPos.y - 10,
      duration: 3,
      ease: 'power2.in',
    }, '<0.5');

    // Animate flukes raising
    if (this.meshRefs.flukeLeft && this.meshRefs.flukeRight) {
      tl.to([this.meshRefs.flukeLeft.rotation, this.meshRefs.flukeRight.rotation], {
        y: 0.3,
        duration: 1.5,
        ease: 'power1.out',
      }, '<');
    }

    return tl;
  }

  public setConfig(config: Partial<WhaleAnimationConfig>): void {
    this.config = { ...this.config, ...config };
  }

  public setSwimSpeed(speed: number): void {
    this.config.swimSpeed = Math.max(0, Math.min(1, speed));
  }

  public setHuntingMode(isHunting: boolean): void {
    this.config.isHunting = isHunting;
    this.config.isResting = false;
  }

  public setRestingMode(isResting: boolean): void {
    this.config.isResting = isResting;
    this.config.isHunting = false;
  }

  public dispose(): void {
    gsap.killTweensOf(this.whaleGroup.position);
    gsap.killTweensOf(this.whaleGroup.rotation);
    Object.values(this.meshRefs).forEach((mesh) => {
      if (mesh) {
        gsap.killTweensOf(mesh.position);
        gsap.killTweensOf(mesh.rotation);
        gsap.killTweensOf(mesh.scale);
      }
    });
  }
}

// Usage in WhaleViewer.tsx:
/*
import { WhaleAnimationSystem } from './three/WhaleAnimationSystem';

// After creating whale meshes:
const animationSystem = new WhaleAnimationSystem(whaleGroup, meshRefs.current, {
  breathingRate: 4,
  swimSpeed: 0.5,
});

// In animation loop:
animationSystem.update(deltaTime);

// Trigger special animations:
// animationSystem.playDiveAnimation();
// animationSystem.setHuntingMode(true);

// Cleanup:
animationSystem.dispose();
*/
```

---

## Summary of Recommended Priorities

### High Priority (Implement First)
1. **Whale Skin Material** - Immediate visual impact with minimal performance cost
2. **Organic Animation System** - Brings the whale to life
3. **Depth Fog Enhancement** - Improves immersion significantly

### Medium Priority
4. **Underwater Light Rays** - Beautiful effect for shallow depths
5. **Enhanced Particle System** - GPU-accelerated for better performance
6. **LOD System** - Important for mobile support

### Lower Priority (Future Enhancements)
7. **Echolocation Visualization** - Complex but educational
8. **Squid Encounter System** - Optional mini-game element
9. **Spermaceti Animation** - Detailed mechanism visualization
10. **Caustic Effects** - Performance-intensive but visually stunning

---

## Performance Budgets

| Feature | Draw Calls | Triangles | Texture Memory |
|---------|------------|-----------|----------------|
| Whale Model (High LOD) | 8-10 | ~50,000 | 8MB |
| Whale Model (Low LOD) | 8-10 | ~5,000 | 8MB |
| Particle System | 1 | 0 (points) | 1MB |
| Light Rays | 8-12 | ~800 | 0 |
| Bioluminescence | 1-3 | ~100 | 1MB |
| Total Budget | <30 | <60,000 | <15MB |

---

## Browser Compatibility Notes

- **WebGL 2.0**: Required for shader features
- **iOS Safari**: Limit particle count to 200
- **Mobile Chrome**: Disable post-processing
- **Desktop**: Full feature set supported

---

*Document prepared for Sperm Whale Visualization Project*
*Last Updated: December 2024*
