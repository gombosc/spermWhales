'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface DiveWhale3DProps {
  depth: number;
  maxDepth: number;
}

export default function DiveWhale3D({ depth, maxDepth }: DiveWhale3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const whaleRef = useRef<THREE.Group | null>(null);
  const animationIdRef = useRef<number>(0);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 0, 20);
    cameraRef.current = camera;

    // Renderer with transparency
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x4488aa, 0.6);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0x00ffff, 1.2);
    mainLight.position.set(5, 5, 10);
    scene.add(mainLight);

    const backLight = new THREE.DirectionalLight(0x0044aa, 0.5);
    backLight.position.set(-5, -5, -10);
    scene.add(backLight);

    // Load animated whale model
    const loader = new GLTFLoader();
    loader.load(
      '/models/sperm_whale.glb',
      (gltf) => {
        const model = gltf.scene;

        // Enable shadows
        model.traverse((child) => {
          if (child.type === 'Mesh' || child.type === 'SkinnedMesh') {
            const mesh = child as THREE.Mesh;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
          }
        });

        // Scale and center
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);

        if (maxDim > 0 && isFinite(maxDim)) {
          const targetScale = 12 / maxDim;
          model.scale.setScalar(targetScale);

          model.updateMatrixWorld(true);
          const scaledBox = new THREE.Box3().setFromObject(model);
          const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
          model.position.sub(scaledCenter);
        }

        // Rotate to face right
        model.rotation.y = -Math.PI / 2;

        whaleRef.current = model;
        scene.add(model);

        // Animation mixer
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixerRef.current = mixer;
          gltf.animations.forEach((clip) => {
            const action = mixer.clipAction(clip);
            action.play();
          });
        }
      },
      undefined,
      (error) => console.error('Failed to load dive whale:', error)
    );

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);

      const delta = clock.getDelta();

      // Update animation mixer
      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }

      // Gentle swimming motion
      if (whaleRef.current) {
        whaleRef.current.position.y = Math.sin(clock.elapsedTime * 0.5) * 0.3;
        whaleRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.3) * 0.05;
      }

      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationIdRef.current);
      window.removeEventListener('resize', handleResize);

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((mat) => mat.dispose());
          } else if (object.material) {
            object.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update whale based on depth
  useEffect(() => {
    if (!whaleRef.current) return;

    const progress = depth / maxDepth;

    // Tilt whale downward as it dives deeper
    whaleRef.current.rotation.x = progress * 0.3;

    // Slight color shift based on depth (darken in deep water)
    whaleRef.current.traverse((child) => {
      if (child.type === 'Mesh' || child.type === 'SkinnedMesh') {
        const mesh = child as THREE.Mesh;
        if (mesh.material && 'color' in mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          const brightness = 1 - progress * 0.3;
          mat.color.setRGB(brightness * 0.4, brightness * 0.5, brightness * 0.6);
        }
      }
    });
  }, [depth, maxDepth]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
    />
  );
}
