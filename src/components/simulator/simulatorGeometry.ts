import * as THREE from 'three';

export function getCorridorCenterX(z: number, curveAmplitude: number): number {
  if (curveAmplitude === 0) return 0;
  return curveAmplitude * Math.sin(z * 0.036);
}

export function getCorridorYaw(z: number, curveAmplitude: number): number {
  if (curveAmplitude === 0) return 0;
  return Math.atan(curveAmplitude * 0.036 * Math.cos(z * 0.036));
}

export function updateRoadRibbonGeometry(
  geometry: THREE.BufferGeometry,
  width: number,
  length: number,
  segments: number,
  curveAmplitude: number,
  yOffset: number
): void {
  const halfW = width / 2;
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = -length / 2 + t * length;
    const cx = getCorridorCenterX(z, curveAmplitude);
    const yaw = getCorridorYaw(z, curveAmplitude);
    const nx = Math.cos(yaw);
    const nz = -Math.sin(yaw);

    const vIdx = i * 2;
    positions[vIdx * 3] = cx - nx * halfW;
    positions[vIdx * 3 + 1] = yOffset;
    positions[vIdx * 3 + 2] = z - nz * halfW;

    positions[(vIdx + 1) * 3] = cx + nx * halfW;
    positions[(vIdx + 1) * 3 + 1] = yOffset;
    positions[(vIdx + 1) * 3 + 2] = z + nz * halfW;

    uvs[vIdx * 2] = 0;
    uvs[vIdx * 2 + 1] = t;
    uvs[(vIdx + 1) * 2] = 1;
    uvs[(vIdx + 1) * 2 + 1] = t;

    if (i < segments) {
      const a = vIdx;
      const b = vIdx + 1;
      const c = vIdx + 2;
      const d = vIdx + 3;
      indices.push(a, c, b, b, c, d);
    }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
}

export function updateBoxStripRibbonGeometry(
  geometry: THREE.BufferGeometry,
  width: number,
  height: number,
  length: number,
  segments: number,
  curveAmplitude: number,
  baseY: number
): void {
  const halfW = width / 2;
  const vertsPerRow = 4; // bottom-left, top-left, top-right, bottom-right
  const positions = new Float32Array((segments + 1) * vertsPerRow * 3);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = -length / 2 + t * length;
    const cx = getCorridorCenterX(z, curveAmplitude);
    const yaw = getCorridorYaw(z, curveAmplitude);
    const nx = Math.cos(yaw);
    const nz = -Math.sin(yaw);

    const base = i * vertsPerRow;
    const lx = cx - nx * halfW;
    const lz = z - nz * halfW;
    const rx = cx + nx * halfW;
    const rz = z + nz * halfW;

    // 0: bottom-left
    positions[base * 3] = lx;
    positions[base * 3 + 1] = baseY;
    positions[base * 3 + 2] = lz;
    // 1: top-left
    positions[(base + 1) * 3] = lx;
    positions[(base + 1) * 3 + 1] = baseY + height;
    positions[(base + 1) * 3 + 2] = lz;
    // 2: top-right
    positions[(base + 2) * 3] = rx;
    positions[(base + 2) * 3 + 1] = baseY + height;
    positions[(base + 2) * 3 + 2] = rz;
    // 3: bottom-right
    positions[(base + 3) * 3] = rx;
    positions[(base + 3) * 3 + 1] = baseY;
    positions[(base + 3) * 3 + 2] = rz;

    if (i < segments) {
      const n = base + vertsPerRow;
      // Left wall
      indices.push(base, n, base + 1, base + 1, n, n + 1);
      // Top cap
      indices.push(base + 1, n + 1, base + 2, base + 2, n + 1, n + 2);
      // Right wall
      indices.push(base + 2, n + 2, base + 3, base + 3, n + 2, n + 3);
    }
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
}

export interface ArticulatedAnimal {
  group: THREE.Group;
  legs: THREE.Group[];
  headGroup: THREE.Group;
}

export function createArticulatedDeer(): ArticulatedAnimal {
  const group = new THREE.Group();
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x9c6635, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd9b896, roughness: 0.82 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 1.32), coatMat);
  torso.position.set(0, 1.04, 0);
  torso.castShadow = true;
  group.add(torso);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.32, 0.52);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, 0.68, 10), coatMat);
  neck.position.set(0, 0.25, 0.08);
  neck.rotation.x = 0.32;
  neck.castShadow = true;
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.25, 0.46), coatMat);
  head.position.set(0, 0.54, 0.26);
  head.castShadow = true;
  headGroup.add(head);

  [-0.16, 0.16].forEach((ax) => {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.42, 6), bellyMat);
    antler.position.set(ax, 0.82, 0.16);
    antler.rotation.z = ax > 0 ? -0.32 : 0.32;
    headGroup.add(antler);
  });
  group.add(headGroup);

  const legs: THREE.Group[] = [];
  const legAnchors: Array<[number, number]> = [
    [-0.18, 0.46],
    [0.18, 0.46],
    [-0.18, -0.46],
    [0.18, -0.46],
  ];
  legAnchors.forEach(([lx, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.84, lz);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.045, 0.84, 8), coatMat);
    legMesh.position.y = -0.42;
    legMesh.castShadow = true;
    legPivot.add(legMesh);
    group.add(legPivot);
    legs.push(legPivot);
  });

  return { group, legs, headGroup };
}

export function createArticulatedCow(): ArticulatedAnimal {
  const group = new THREE.Group();
  const hideMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
  const patchMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.88 });
  const hornMat = new THREE.MeshStandardMaterial({ color: 0xd6cfc2, roughness: 0.5 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.82, 1.65), hideMat);
  torso.position.set(0, 1.12, 0);
  torso.castShadow = true;
  group.add(torso);

  const patch = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.72), patchMat);
  patch.position.set(0, 1.24, -0.15);
  group.add(patch);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.28, 0.78);

  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.42), hideMat);
  neck.position.set(0, 0.05, 0.14);
  headGroup.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.48), patchMat);
  head.position.set(0, 0.08, 0.42);
  head.castShadow = true;
  headGroup.add(head);

  [-0.22, 0.22].forEach((hx) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.26, 6), hornMat);
    horn.position.set(hx, 0.3, 0.38);
    horn.rotation.z = hx > 0 ? -0.75 : 0.75;
    headGroup.add(horn);
  });
  group.add(headGroup);

  const legs: THREE.Group[] = [];
  const legAnchors: Array<[number, number]> = [
    [-0.28, 0.56],
    [0.28, 0.56],
    [-0.28, -0.56],
    [0.28, -0.56],
  ];
  legAnchors.forEach(([lx, lz]) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(lx, 0.78, lz);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.78, 8), hideMat);
    legMesh.position.y = -0.39;
    legMesh.castShadow = true;
    legPivot.add(legMesh);
    group.add(legPivot);
    legs.push(legPivot);
  });

  return { group, legs, headGroup };
}
