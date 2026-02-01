import * as THREE from 'three';

/**
 * Anatomically accurate Sperm Whale (Physeter macrocephalus) geometry generator
 * Based on scientific references and anatomical diagrams
 *
 * Key proportions:
 * - Total length: 18m (scaled to ~16 units in Three.js)
 * - Head: 1/3 of body length (~5.3 units)
 * - Body tapers gradually to tail
 * - Lower jaw: narrow, underslung
 * - Flukes: wide, horizontal with median notch
 */

export interface WhaleGeometryOptions {
  segments?: number;       // Longitudinal segments (detail level)
  radialSegments?: number; // Around the body
  scale?: number;          // Overall scale multiplier
}

export interface WhaleGeometryResult {
  body: THREE.BufferGeometry;
  head: THREE.BufferGeometry;
  lowerJaw: THREE.BufferGeometry;
  flukeLeft: THREE.BufferGeometry;
  flukeRight: THREE.BufferGeometry;
  pectoralFinLeft: THREE.BufferGeometry;
  pectoralFinRight: THREE.BufferGeometry;
  dorsalHump: THREE.BufferGeometry;
  blowhole: THREE.BufferGeometry;
  // For anatomy layers
  spermacetiOrgan: THREE.BufferGeometry;
  junkMelon: THREE.BufferGeometry;
}

/**
 * Creates the main body using spline-based cross-sections
 */
function createBodyGeometry(
  segments: number,
  radialSegments: number,
  scale: number
): THREE.BufferGeometry {
  // Define the body profile using control points
  // X = length along body (0 = nose, 16 = tail)
  // Y = height profile
  // Z = width profile

  // Side profile control points (X, Y) - defines top and bottom edges
  const topProfile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.3, 0),      // Nose tip (slightly below center)
    new THREE.Vector3(1, 1.8, 0),      // Front of head rises sharply
    new THREE.Vector3(2, 2.2, 0),      // Top of head (box-like)
    new THREE.Vector3(4, 2.1, 0),      // Head plateau
    new THREE.Vector3(5.5, 1.8, 0),    // Head-body junction
    new THREE.Vector3(7, 1.5, 0),      // Mid body
    new THREE.Vector3(9, 1.3, 0),      // Behind pectoral fins
    new THREE.Vector3(11, 1.0, 0),     // Dorsal hump area
    new THREE.Vector3(13, 0.6, 0),     // Tapering
    new THREE.Vector3(15, 0.25, 0),    // Near tail
    new THREE.Vector3(16, 0.1, 0),     // Tail stock
  ]);

  const bottomProfile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, 0),      // Nose tip
    new THREE.Vector3(1, -0.3, 0),     // Under nose
    new THREE.Vector3(2, -0.5, 0),     // Under head (jaw area is separate)
    new THREE.Vector3(4, -0.6, 0),     // Under head
    new THREE.Vector3(5.5, -0.8, 0),   // Head-body junction
    new THREE.Vector3(7, -1.0, 0),     // Mid body (widest)
    new THREE.Vector3(9, -0.9, 0),     // Behind pectoral fins
    new THREE.Vector3(11, -0.7, 0),    // Tapering
    new THREE.Vector3(13, -0.4, 0),    // Tapering more
    new THREE.Vector3(15, -0.15, 0),   // Near tail
    new THREE.Vector3(16, -0.05, 0),   // Tail stock
  ]);

  // Width profile (how wide the body is at each point)
  const widthProfile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.4, 0),      // Nose (narrower)
    new THREE.Vector3(1, 1.2, 0),      // Head widens
    new THREE.Vector3(2, 1.5, 0),      // Head (box-like, wide)
    new THREE.Vector3(4, 1.4, 0),      // Head
    new THREE.Vector3(5.5, 1.2, 0),    // Head-body junction
    new THREE.Vector3(7, 1.3, 0),      // Mid body (widest)
    new THREE.Vector3(9, 1.1, 0),      // Behind pectoral fins
    new THREE.Vector3(11, 0.8, 0),     // Tapering
    new THREE.Vector3(13, 0.5, 0),     // More taper
    new THREE.Vector3(15, 0.2, 0),     // Near tail
    new THREE.Vector3(16, 0.08, 0),    // Tail stock (very narrow)
  ]);

  // Sample the profiles
  const topPoints = topProfile.getPoints(segments);
  const bottomPoints = bottomProfile.getPoints(segments);
  const widthPoints = widthProfile.getPoints(segments);

  // Build vertices by creating elliptical cross-sections
  const vertices: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = t * 16; // Length position

    const top = topPoints[i].y;
    const bottom = bottomPoints[i].y;
    const width = widthPoints[i].y;

    const centerY = (top + bottom) / 2;
    const radiusY = (top - bottom) / 2;
    const radiusZ = width;

    // Create cross-section vertices
    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;

      // Elliptical cross-section with slight bottom flattening
      let y = centerY + Math.sin(theta) * radiusY;
      let z = Math.cos(theta) * radiusZ;

      // Flatten the bottom slightly for more realistic shape
      if (theta > Math.PI * 0.4 && theta < Math.PI * 1.6) {
        y *= 0.95;
      }

      // Add slight wrinkle variation for organic feel
      const wrinkle = Math.sin(x * 3 + theta * 2) * 0.02;

      vertices.push((x - 8) * scale, y * scale + wrinkle, z * scale);

      // Calculate normal
      const nx = 0;
      const ny = Math.sin(theta);
      const nz = Math.cos(theta);
      const len = Math.sqrt(ny * ny + nz * nz);
      normals.push(nx, ny / len, nz / len);

      // UV coordinates
      uvs.push(t, j / radialSegments);
    }
  }

  // Build indices
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * (radialSegments + 1) + j;
      const b = a + radialSegments + 1;
      const c = a + 1;
      const d = b + 1;

      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

/**
 * Creates the distinctive box-like head shape
 */
function createHeadGeometry(scale: number): THREE.BufferGeometry {
  // The sperm whale head is distinctive - box-like with flat front
  const shape = new THREE.Shape();

  // Side profile of head (looking from the side)
  shape.moveTo(0, 0);           // Bottom front
  shape.lineTo(0.3, -0.3);      // Slight underhang
  shape.lineTo(5, -0.5);        // Bottom of head
  shape.quadraticCurveTo(5.5, -0.3, 5.5, 0.5); // Curve to back
  shape.lineTo(5.5, 1.5);       // Back of head
  shape.quadraticCurveTo(5, 2.2, 4, 2.2);      // Top back curve
  shape.lineTo(1, 2.1);         // Top of head (flat)
  shape.quadraticCurveTo(0.3, 2.0, 0, 1.5);    // Front curve down
  shape.lineTo(0, 0);           // Back to start

  const extrudeSettings = {
    steps: 16,
    depth: 2.8,
    bevelEnabled: true,
    bevelThickness: 0.3,
    bevelSize: 0.2,
    bevelSegments: 8,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateY(Math.PI / 2);
  geometry.scale(scale, scale, scale);
  geometry.translate(5.5 * scale, 0.5 * scale, 0);

  return geometry;
}

/**
 * Creates the narrow, underslung lower jaw with teeth sockets
 */
function createLowerJawGeometry(scale: number): THREE.BufferGeometry {
  // Lower jaw is long, narrow, and contains the teeth
  const jawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),        // Tip
    new THREE.Vector3(1.5, 0.05, 0),   // Mid
    new THREE.Vector3(3, 0.1, 0),      // Back
    new THREE.Vector3(4.5, 0.15, 0),   // Near head
  ]);

  const jawShape = new THREE.Shape();
  // Cross-section of jaw (looking from front)
  jawShape.moveTo(0, 0);
  jawShape.lineTo(0.15, -0.15);
  jawShape.lineTo(0.3, -0.1);
  jawShape.lineTo(0.3, 0.05);
  jawShape.lineTo(0.15, 0.1);
  jawShape.lineTo(0, 0.08);
  jawShape.lineTo(-0.15, 0.1);
  jawShape.lineTo(-0.3, 0.05);
  jawShape.lineTo(-0.3, -0.1);
  jawShape.lineTo(-0.15, -0.15);
  jawShape.lineTo(0, 0);

  const geometry = new THREE.ExtrudeGeometry(jawShape, {
    steps: 32,
    extrudePath: jawCurve,
    bevelEnabled: false,
  });

  geometry.scale(scale, scale, scale);
  geometry.translate(3.5 * scale, -1.3 * scale, 0);

  return geometry;
}

/**
 * Creates a single fluke (tail fin half)
 */
function createFlukeGeometry(scale: number, isLeft: boolean): THREE.BufferGeometry {
  const shape = new THREE.Shape();

  // Fluke shape (teardrop/wing shape)
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.8, 0.3, 2, 0.8);    // Leading edge
  shape.quadraticCurveTo(2.5, 0.7, 2.8, 0.4);  // Tip
  shape.quadraticCurveTo(2.5, 0.2, 2, 0.1);    // Trailing edge
  shape.quadraticCurveTo(0.8, 0, 0, 0);        // Back to root

  const geometry = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 4,
  });

  geometry.center();
  geometry.rotateX(Math.PI / 2);
  geometry.scale(scale, scale, scale);

  const zOffset = isLeft ? 1.2 * scale : -1.2 * scale;
  const yRotation = isLeft ? 0.15 : -0.15;

  geometry.rotateY(yRotation);
  geometry.translate(-7.8 * scale, 0, zOffset);

  return geometry;
}

/**
 * Creates a pectoral fin (flipper)
 */
function createPectoralFinGeometry(scale: number, isLeft: boolean): THREE.BufferGeometry {
  // Sperm whale pectoral fins are small and paddle-shaped
  const shape = new THREE.Shape();

  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.2, 0.3, 0.5, 0.5);   // Leading edge
  shape.quadraticCurveTo(0.7, 0.45, 0.8, 0.3);  // Tip
  shape.quadraticCurveTo(0.6, 0.1, 0.3, 0);     // Trailing edge
  shape.lineTo(0, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
  });

  geometry.center();
  geometry.scale(scale * 1.5, scale * 1.5, scale);

  const zOffset = isLeft ? 1.1 * scale : -1.1 * scale;
  const zRotation = isLeft ? -0.4 : 0.4;

  geometry.rotateZ(zRotation);
  geometry.rotateY(isLeft ? 0.3 : -0.3);
  geometry.translate(2 * scale, -0.7 * scale, zOffset);

  return geometry;
}

/**
 * Creates the dorsal hump (sperm whales don't have a true dorsal fin)
 */
function createDorsalHumpGeometry(scale: number): THREE.BufferGeometry {
  // Series of small humps/knuckles along the back
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];

  // Main hump
  const mainHump = new THREE.SphereGeometry(0.25 * scale, 16, 12);
  mainHump.scale(2, 0.8, 1);
  mainHump.translate(-2 * scale, 1.1 * scale, 0);
  geometries.push(mainHump);

  // Trailing knuckles
  for (let i = 1; i <= 4; i++) {
    const knuckle = new THREE.SphereGeometry(0.12 * scale, 8, 6);
    knuckle.scale(1.5, 0.8, 1);
    knuckle.translate((-2 - i * 0.8) * scale, (1.0 - i * 0.08) * scale, 0);
    geometries.push(knuckle);
  }

  // Merge all knuckles into one geometry
  return mergeGeometries(geometries);
}

/**
 * Creates the blowhole (single, S-shaped, at front-left of head)
 */
function createBlowholeGeometry(scale: number): THREE.BufferGeometry {
  // S-shaped blowhole at front-left of head
  const shape = new THREE.Shape();
  shape.ellipse(0, 0, 0.15, 0.08, 0, Math.PI * 2, false, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 4,
  });

  geometry.scale(scale, scale, scale);
  geometry.rotateX(-Math.PI / 2);
  geometry.rotateZ(0.2); // S-shape angle
  geometry.translate(6 * scale, 2.1 * scale, 0.3 * scale); // Front-left position

  return geometry;
}

/**
 * Creates the spermaceti organ (internal anatomy)
 */
function createSpermacetiOrganGeometry(scale: number): THREE.BufferGeometry {
  // Large oil-filled organ in upper head
  const geometry = new THREE.CapsuleGeometry(0.6 * scale, 3 * scale, 8, 16);
  geometry.rotateZ(Math.PI / 2);
  geometry.translate(4.5 * scale, 1.2 * scale, 0);
  return geometry;
}

/**
 * Creates the junk/melon (internal anatomy)
 */
function createJunkMelonGeometry(scale: number): THREE.BufferGeometry {
  // Connective tissue below spermaceti organ
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(1, 0.5, 2.5, 0.3);
  shape.quadraticCurveTo(3, 0.1, 3, -0.2);
  shape.quadraticCurveTo(2, -0.5, 0.5, -0.3);
  shape.quadraticCurveTo(0, -0.1, 0, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    steps: 8,
    depth: 1.5,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 4,
  });

  geometry.center();
  geometry.rotateY(Math.PI / 2);
  geometry.scale(scale, scale, scale);
  geometry.translate(5 * scale, 0.2 * scale, 0);

  return geometry;
}

/**
 * Helper to merge multiple geometries
 */
function mergeGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];

  geometries.forEach(geo => {
    const pos = geo.getAttribute('position');
    const norm = geo.getAttribute('normal');
    const uv = geo.getAttribute('uv');

    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (norm) normals.push(norm.getX(i), norm.getY(i), norm.getZ(i));
      if (uv) uvs.push(uv.getX(i), uv.getY(i));
    }
  });

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  if (normals.length > 0) merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  if (uvs.length > 0) merged.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  merged.computeVertexNormals();

  return merged;
}

/**
 * Main function to create all whale geometry parts
 */
export function createSpermWhaleGeometry(
  options: WhaleGeometryOptions = {}
): WhaleGeometryResult {
  const {
    segments = 64,
    radialSegments = 32,
    scale = 1,
  } = options;

  return {
    body: createBodyGeometry(segments, radialSegments, scale),
    head: createHeadGeometry(scale),
    lowerJaw: createLowerJawGeometry(scale),
    flukeLeft: createFlukeGeometry(scale, true),
    flukeRight: createFlukeGeometry(scale, false),
    pectoralFinLeft: createPectoralFinGeometry(scale, true),
    pectoralFinRight: createPectoralFinGeometry(scale, false),
    dorsalHump: createDorsalHumpGeometry(scale),
    blowhole: createBlowholeGeometry(scale),
    spermacetiOrgan: createSpermacetiOrganGeometry(scale),
    junkMelon: createJunkMelonGeometry(scale),
  };
}

/**
 * Creates a complete whale mesh group with all parts
 */
export function createSpermWhaleMesh(
  options: WhaleGeometryOptions = {},
  material?: THREE.Material
): THREE.Group {
  const geometries = createSpermWhaleGeometry(options);

  const defaultMaterial = new THREE.MeshStandardMaterial({
    color: 0x3a3a3a,
    roughness: 0.7,
    metalness: 0.1,
  });

  const whaleMaterial = material || defaultMaterial;

  const jawMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a4a4a,
    roughness: 0.6,
    metalness: 0.1,
  });

  const flukeMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a2a2a,
    roughness: 0.6,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const group = new THREE.Group();

  // Main body
  const body = new THREE.Mesh(geometries.body, whaleMaterial);
  body.castShadow = true;
  body.receiveShadow = true;
  body.name = 'body';
  group.add(body);

  // Lower jaw
  const jaw = new THREE.Mesh(geometries.lowerJaw, jawMaterial);
  jaw.castShadow = true;
  jaw.name = 'jaw';
  group.add(jaw);

  // Flukes
  const flukeLeft = new THREE.Mesh(geometries.flukeLeft, flukeMaterial);
  flukeLeft.castShadow = true;
  flukeLeft.name = 'flukeLeft';
  group.add(flukeLeft);

  const flukeRight = new THREE.Mesh(geometries.flukeRight, flukeMaterial);
  flukeRight.castShadow = true;
  flukeRight.name = 'flukeRight';
  group.add(flukeRight);

  // Pectoral fins
  const finLeft = new THREE.Mesh(geometries.pectoralFinLeft, flukeMaterial);
  finLeft.castShadow = true;
  finLeft.name = 'finLeft';
  group.add(finLeft);

  const finRight = new THREE.Mesh(geometries.pectoralFinRight, flukeMaterial);
  finRight.castShadow = true;
  finRight.name = 'finRight';
  group.add(finRight);

  // Dorsal hump
  const dorsal = new THREE.Mesh(geometries.dorsalHump, whaleMaterial);
  dorsal.castShadow = true;
  dorsal.name = 'dorsal';
  group.add(dorsal);

  // Blowhole (darker material)
  const blowholeMaterial = new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.9,
  });
  const blowhole = new THREE.Mesh(geometries.blowhole, blowholeMaterial);
  blowhole.name = 'blowhole';
  group.add(blowhole);

  return group;
}

/**
 * Creates internal anatomy layers for educational display
 */
export function createAnatomyLayers(
  options: WhaleGeometryOptions = {}
): THREE.Group {
  const geometries = createSpermWhaleGeometry(options);
  const group = new THREE.Group();

  // Spermaceti organ (yellow/golden)
  const spermacetiMaterial = new THREE.MeshStandardMaterial({
    color: 0xf4d03f,
    transparent: true,
    opacity: 0.7,
    roughness: 0.3,
  });
  const spermaceti = new THREE.Mesh(geometries.spermacetiOrgan, spermacetiMaterial);
  spermaceti.name = 'spermacetiOrgan';
  group.add(spermaceti);

  // Junk/Melon (blue/cyan)
  const junkMaterial = new THREE.MeshStandardMaterial({
    color: 0x5dade2,
    transparent: true,
    opacity: 0.6,
    roughness: 0.4,
  });
  const junk = new THREE.Mesh(geometries.junkMelon, junkMaterial);
  junk.name = 'junkMelon';
  group.add(junk);

  return group;
}
