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

  // Add natural skin wrinkles (characteristic of sperm whale skin)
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

// Helper to dispose of material and its textures
export function disposeWhaleSkinMaterial(material: THREE.MeshStandardMaterial): void {
  material.map?.dispose();
  material.normalMap?.dispose();
  material.roughnessMap?.dispose();
  material.dispose();
}
