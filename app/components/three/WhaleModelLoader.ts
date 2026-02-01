import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export interface LoadedWhaleModel {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
  mixer?: THREE.AnimationMixer;
}

// Singleton DRACOLoader to prevent memory leaks from creating multiple instances
// Each instance loads ~200KB of WASM decoders that accumulate in memory
let dracoLoaderInstance: DRACOLoader | null = null;

function getDracoLoader(): DRACOLoader {
  if (!dracoLoaderInstance) {
    dracoLoaderInstance = new DRACOLoader();
    dracoLoaderInstance.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
  }
  return dracoLoaderInstance;
}

/**
 * Dispose of the DRACOLoader singleton when no longer needed
 * Call this on app unmount or when cleaning up resources
 */
export function disposeDracoLoader(): void {
  if (dracoLoaderInstance) {
    dracoLoaderInstance.dispose();
    dracoLoaderInstance = null;
  }
}

/**
 * Loads a GLTF/GLB whale model
 * @param modelPath - Path to the model file (e.g., '/models/whale.glb')
 * @param onProgress - Optional progress callback
 */
export async function loadWhaleModel(
  modelPath: string,
  onProgress?: (progress: number) => void
): Promise<LoadedWhaleModel> {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();

    // Use singleton DRACOLoader to prevent memory leaks
    loader.setDRACOLoader(getDracoLoader());

    loader.load(
      modelPath,
      (gltf: GLTF) => {
        const model = gltf.scene;

        // Center the model
        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);

        // Calculate scale to fit our scene (target ~16 units length)
        const size = box.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetSize = 16;
        const scale = targetSize / maxDim;
        model.scale.setScalar(scale);

        // Enable shadows on all meshes
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            // Ensure materials are properly set up
            if (child.material) {
              const material = child.material as THREE.MeshStandardMaterial;
              if (material.map) {
                material.map.colorSpace = THREE.SRGBColorSpace;
              }
            }
          }
        });

        // Set up animation mixer if animations exist
        let mixer: THREE.AnimationMixer | undefined;
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(model);
          // Auto-play first animation
          const action = mixer.clipAction(gltf.animations[0]);
          action.play();
        }

        resolve({
          scene: model,
          animations: gltf.animations || [],
          mixer,
        });
      },
      (xhr) => {
        if (onProgress && xhr.total > 0) {
          const progress = (xhr.loaded / xhr.total) * 100;
          onProgress(progress);
        }
      },
      (error) => {
        console.error('Error loading whale model:', error);
        reject(error);
      }
    );
  });
}

/**
 * Applies custom material to loaded model
 */
export function applyWhaleMaterial(
  model: THREE.Group,
  material: THREE.Material
): void {
  model.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.material = material;
    }
  });
}

/**
 * Gets bounding box info for hotspot positioning
 */
export function getModelBounds(model: THREE.Group): {
  size: THREE.Vector3;
  center: THREE.Vector3;
  min: THREE.Vector3;
  max: THREE.Vector3;
} {
  const box = new THREE.Box3().setFromObject(model);
  return {
    size: box.getSize(new THREE.Vector3()),
    center: box.getCenter(new THREE.Vector3()),
    min: box.min.clone(),
    max: box.max.clone(),
  };
}

/**
 * Finds named parts in the model (if the model has named meshes)
 */
export function findModelParts(model: THREE.Group): Map<string, THREE.Object3D> {
  const parts = new Map<string, THREE.Object3D>();

  model.traverse((child) => {
    if (child.name) {
      parts.set(child.name.toLowerCase(), child);
    }
  });

  return parts;
}
