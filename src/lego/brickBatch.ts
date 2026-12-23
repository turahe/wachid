import * as THREE from 'three';
import { BRICK, PLATE, STUD_H, STUD_R, UNIT } from './constants';

export interface BrickPiece {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: number;
}

/**
 * Collects brick placements in stud space, then flushes them into
 * InstancedMesh groups (one body mesh per unique size, one stud mesh).
 */
export class BrickBatch {
  readonly pieces: BrickPiece[] = [];

  /** Place a piece whose min-corner stud is (sx, sz). y is the bottom in world units. */
  place(
    sx: number,
    sz: number,
    y: number,
    w: number,
    d: number,
    h: number,
    color: number,
  ): void {
    this.pieces.push({
      x: (sx + (w - 1) / 2) * UNIT,
      y,
      z: (sz + (d - 1) / 2) * UNIT,
      w,
      d,
      h,
      color,
    });
  }

  brick(
    sx: number,
    sz: number,
    y: number,
    w: number,
    d: number,
    color: number,
    layers = 1,
  ): void {
    for (let i = 0; i < layers; i++) {
      this.place(sx, sz, y + i * BRICK, w, d, BRICK, color);
    }
  }

  plate(
    sx: number,
    sz: number,
    y: number,
    w: number,
    d: number,
    color: number,
  ): void {
    this.place(sx, sz, y, w, d, PLATE, color);
  }

  /** Fill a rectangular pad of plates. */
  pad(
    sx: number,
    sz: number,
    w: number,
    d: number,
    color: number,
    y = -PLATE,
  ): void {
    for (let x = 0; x < w; x += 2) {
      for (let z = 0; z < d; z += 2) {
        const pw = Math.min(2, w - x);
        const pd = Math.min(2, d - z);
        this.plate(sx + x, sz + z, y, pw, pd, color);
      }
    }
  }

  /** Hollow rectangular wall of bricks. */
  walls(
    sx: number,
    sz: number,
    y: number,
    w: number,
    d: number,
    color: number,
    layers: number,
  ): void {
    for (let layer = 0; layer < layers; layer++) {
      const yy = y + layer * BRICK;
      for (let x = 0; x < w; x++) {
        this.place(sx + x, sz, yy, 1, 1, BRICK, color);
        this.place(sx + x, sz + d - 1, yy, 1, 1, BRICK, color);
      }
      for (let z = 1; z < d - 1; z++) {
        this.place(sx, sz + z, yy, 1, 1, BRICK, color);
        this.place(sx + w - 1, sz + z, yy, 1, 1, BRICK, color);
      }
    }
  }
}

export interface InstancedWorld {
  group: THREE.Group;
  dispose: () => void;
}

export function createInstancedBricks(
  batch: BrickBatch,
  options: { shadows: boolean; studs: boolean },
): InstancedWorld {
  const group = new THREE.Group();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    roughness: 0.38,
    metalness: 0.04,
  });
  materials.push(bodyMat);

  const bySize = new Map<string, BrickPiece[]>();
  for (const piece of batch.pieces) {
    const key = `${piece.w}x${piece.d}x${piece.h.toFixed(3)}`;
    const list = bySize.get(key);
    if (list) list.push(piece);
    else bySize.set(key, [piece]);
  }

  for (const pieces of bySize.values()) {
    const sample = pieces[0];
    const geo = new THREE.BoxGeometry(
      sample.w * UNIT * 0.96,
      sample.h,
      sample.d * UNIT * 0.96,
    );
    geometries.push(geo);
    const mesh = new THREE.InstancedMesh(geo, bodyMat, pieces.length);
    mesh.castShadow = options.shadows;
    mesh.receiveShadow = options.shadows;
    pieces.forEach((piece, i) => {
      dummy.position.set(piece.x, piece.y + piece.h / 2, piece.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, color.setHex(piece.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    group.add(mesh);
  }

  if (options.studs) {
    let studCount = 0;
    for (const piece of batch.pieces) studCount += piece.w * piece.d;

    const studGeo = new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 8);
    const studMat = new THREE.MeshStandardMaterial({
      roughness: 0.32,
      metalness: 0.05,
    });
    geometries.push(studGeo);
    materials.push(studMat);

    const studs = new THREE.InstancedMesh(studGeo, studMat, studCount);
    studs.castShadow = options.shadows;
    studs.receiveShadow = options.shadows;

    let si = 0;
    for (const piece of batch.pieces) {
      const originX = piece.x - ((piece.w - 1) / 2) * UNIT;
      const originZ = piece.z - ((piece.d - 1) / 2) * UNIT;
      for (let ix = 0; ix < piece.w; ix++) {
        for (let iz = 0; iz < piece.d; iz++) {
          dummy.position.set(
            originX + ix * UNIT,
            piece.y + piece.h + STUD_H / 2,
            originZ + iz * UNIT,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          studs.setMatrixAt(si, dummy.matrix);
          studs.setColorAt(si, color.setHex(piece.color));
          si++;
        }
      }
    }
    studs.instanceMatrix.needsUpdate = true;
    if (studs.instanceColor) studs.instanceColor.needsUpdate = true;
    group.add(studs);
  }

  return {
    group,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
