import * as THREE from 'three';
import gsap from 'gsap';

export interface WhaleMeshRefs {
  body?: THREE.Mesh;
  head?: THREE.Mesh;
  jaw?: THREE.Mesh;
  fluke?: THREE.Mesh;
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
      this.updateRestingAnimation();
    } else if (this.config.isHunting) {
      this.updateHuntingAnimation(deltaTime);
    } else {
      this.updateSwimmingAnimation();
    }
  }

  private updateSwimmingAnimation(): void {
    const { body, head, fluke, finLeft, finRight } = this.meshRefs;

    // Breathing - subtle body expansion
    const breathAmount = Math.sin(this.breathPhase) * 0.015;
    if (body) {
      const origScale = this.originalScales.get('body');
      if (origScale) {
        body.scale.y = origScale.y * (1 + breathAmount);
        body.scale.z = origScale.z * (1 + breathAmount * 0.5);
      }
    }

    // Swimming undulation - spine wave from head to tail
    const spineWave = Math.sin(this.swimPhase) * 0.03;
    this.whaleGroup.rotation.y = spineWave;

    // Vertical bobbing
    const origGroupPos = this.originalPositions.get('group');
    if (origGroupPos) {
      this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.7) * 0.1;
    }

    // Head subtle movement
    if (head) {
      const origRot = this.originalRotations.get('head');
      if (origRot) {
        head.rotation.z = origRot.z + Math.sin(this.swimPhase * 0.5) * 0.01;
        head.rotation.y = origRot.y + Math.sin(this.swimPhase * 0.3) * 0.005;
      }
    }

    // Fluke propulsion (main swimming motion)
    const flukeAngle = Math.sin(this.flukePhase) * 0.12 * this.config.swimSpeed;
    if (fluke) {
      const origRot = this.originalRotations.get('fluke');
      if (origRot) {
        fluke.rotation.x = origRot.x + flukeAngle;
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

  private updateRestingAnimation(): void {
    // Slower, minimal movement when resting
    const slowBreath = Math.sin(this.breathPhase * 0.5) * 0.02;

    if (this.meshRefs.body) {
      const origScale = this.originalScales.get('body');
      if (origScale) {
        this.meshRefs.body.scale.y = origScale.y * (1 + slowBreath);
      }
    }

    // Very gentle drift
    const origGroupPos = this.originalPositions.get('group');
    if (origGroupPos) {
      this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.2) * 0.05;
      this.whaleGroup.rotation.y = Math.sin(this.swimPhase * 0.1) * 0.01;
    }
  }

  private updateHuntingAnimation(deltaTime: number): void {
    // More active, aggressive movement
    const { body, head, jaw, fluke } = this.meshRefs;

    // Faster breathing
    const breathAmount = Math.sin(this.breathPhase * 1.5) * 0.02;
    if (body) {
      const origScale = this.originalScales.get('body');
      if (origScale) {
        body.scale.y = origScale.y * (1 + breathAmount);
      }
    }

    // More pronounced swimming motion
    const spineWave = Math.sin(this.swimPhase * 1.5) * 0.05;
    this.whaleGroup.rotation.y = spineWave;

    // Forward surge movement
    const origGroupPos = this.originalPositions.get('group');
    if (origGroupPos) {
      this.whaleGroup.position.z = origGroupPos.z + Math.sin(this.swimPhase) * 0.2;
      this.whaleGroup.position.y = origGroupPos.y + Math.sin(this.swimPhase * 0.8) * 0.15;
    }

    // Active fluke movement
    const flukeAngle = Math.sin(this.flukePhase * 1.5) * 0.2;
    if (fluke) {
      const origRot = this.originalRotations.get('fluke');
      if (origRot) {
        fluke.rotation.x = origRot.x + flukeAngle;
      }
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
    const origPos = this.originalPositions.get('group');
    const origRot = this.originalRotations.get('group');

    if (!origPos || !origRot) return tl;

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
    const origPos = this.originalPositions.get('group');

    if (!origPos) return tl;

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

    // Animate fluke raising
    if (this.meshRefs.fluke) {
      tl.to(this.meshRefs.fluke.rotation, {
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
