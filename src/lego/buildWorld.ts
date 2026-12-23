import { BrickBatch } from './brickBatch';
import { BRICK, DISTRICT_SPACING, PLATE, districtOriginZ } from './constants';
import { BRICK_COLOR as C } from './palette';

export interface WorldBuildOptions {
  mobile: boolean;
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

function tree(batch: BrickBatch, sx: number, sz: number, tall = false): void {
  batch.brick(sx, sz, 0, 1, 1, C.brown, tall ? 3 : 2);
  const top = (tall ? 3 : 2) * BRICK;
  batch.brick(sx - 1, sz - 1, top, 3, 3, C.green, 1);
  batch.brick(sx, sz, top + BRICK, 1, 1, C.lime, 1);
}

function lamp(batch: BrickBatch, sx: number, sz: number): void {
  batch.brick(sx, sz, 0, 1, 1, C.dark, 3);
  batch.plate(sx, sz, 3 * BRICK, 1, 1, C.yellow);
}

function road(batch: BrickBatch, mobile: boolean): void {
  const zStart = 16;
  const zEnd = -9 * DISTRICT_SPACING - 20;
  for (let z = zEnd; z <= zStart; z++) {
    batch.plate(-2, z, -PLATE, 2, 1, C.road);
    batch.plate(0, z, -PLATE, 2, 1, C.road);
    if (z % 4 === 0) batch.plate(-1, z, 0, 1, 1, C.roadLine);
    if (!mobile && z % 8 === 0) {
      lamp(batch, -4, z);
      lamp(batch, 3, z);
    }
  }
}

function districtPad(batch: BrickBatch, originZ: number, color: number = C.grass): void {
  batch.pad(4, originZ - 12, 20, 24, color);
}

function buildHero(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.grassDark);
  // Workbench
  batch.brick(8, z - 2, 0, 8, 4, C.brown, 2);
  batch.plate(8, z - 2, 2 * BRICK, 8, 4, C.tan);
  // Monitor body + cyan screen
  batch.brick(10, z - 1, 2 * BRICK + PLATE, 4, 1, C.black, 3);
  batch.plate(11, z - 1, 3 * BRICK + PLATE, 2, 1, C.screen);
  // Keyboard
  batch.plate(9, z + 1, 2 * BRICK + PLATE, 4, 2, C.dark);
  // Cable coil
  batch.brick(16, z, 0, 2, 2, C.cyan, 1);
  batch.plate(16, z, BRICK, 2, 2, C.navy);
  // Tool wall
  batch.brick(6, z - 8, 0, 10, 1, C.dark, 4);
  batch.plate(7, z - 8, 2 * BRICK, 2, 1, C.amber);
  batch.plate(10, z - 8, 3 * BRICK, 2, 1, C.cyan);
  if (!mobile) {
    batch.brick(18, z + 6, 0, 2, 2, C.orange, 2);
    tree(batch, 20, z + 8);
    tree(batch, 6, z + 9, true);
  }
}

function questionMark(batch: BrickBatch, sx: number, sz: number, color: number): void {
  batch.brick(sx, sz, 0, 1, 1, color, 1);
  batch.brick(sx, sz, 2 * BRICK, 1, 1, color, 3);
  batch.brick(sx - 1, sz, 5 * BRICK, 3, 1, color, 1);
  batch.brick(sx + 1, sz, 4 * BRICK, 1, 1, color, 1);
}

function buildCuriosity(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z);
  questionMark(batch, 8, z - 2, C.cyan);
  questionMark(batch, 13, z + 3, C.yellow);
  questionMark(batch, 18, z - 4, C.violet);
  // Observatory
  batch.brick(15, z + 6, 0, 4, 4, C.white, 2);
  batch.brick(16, z + 7, 2 * BRICK, 2, 2, C.lightGray, 2);
  batch.brick(16, z + 6, 4 * BRICK, 3, 1, C.cyan, 1);
  if (!mobile) {
    const flowers = [C.red, C.yellow, C.magenta, C.orange];
    const rand = rng(42);
    for (let i = 0; i < 10; i++) {
      const fx = 5 + Math.floor(rand() * 16);
      const fz = z - 10 + Math.floor(rand() * 20);
      batch.plate(fx, fz, 0, 1, 1, flowers[i % flowers.length]);
    }
    tree(batch, 6, z + 8);
    tree(batch, 21, z - 8, true);
  }
}

function buildCodeToSystem(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.grassDark);
  const layers = [
    { color: C.cyan, w: 4 },
    { color: C.cyan, w: 6 },
    { color: C.violet, w: 8 },
    { color: C.violet, w: 10 },
    { color: C.blue, w: 12 },
    { color: C.amber, w: 14 },
    { color: C.orange, w: 16 },
  ];
  layers.forEach((layer, i) => {
    const sx = 6 + Math.floor((16 - layer.w) / 2);
    batch.brick(sx, z - 6 + i, i * BRICK, layer.w, 2, layer.color, 1);
    if (!mobile) batch.plate(sx, z - 6 + i, (i + 1) * BRICK, layer.w, 2, C.lightGray);
  });
  // Side stacks representing modules
  batch.brick(6, z + 6, 0, 3, 3, C.navy, 3);
  batch.brick(18, z + 5, 0, 3, 3, C.dark, 4);
}

function buildProblems(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.dark);
  // Control room
  batch.walls(7, z - 6, 0, 12, 10, C.gray, 3);
  batch.plate(8, z - 5, 3 * BRICK, 10, 8, C.black);
  // Status towers: stable / warning / incident
  batch.brick(6, z + 6, 0, 2, 2, C.green, 4);
  batch.plate(6, z + 6, 4 * BRICK, 2, 2, C.lime);
  batch.brick(12, z + 6, 0, 2, 2, C.amber, 5);
  batch.plate(12, z + 6, 5 * BRICK, 2, 2, C.yellow);
  batch.brick(18, z + 6, 0, 2, 2, C.red, 6);
  batch.plate(18, z + 6, 6 * BRICK, 2, 2, C.orange);
  // Dashboard wall
  batch.brick(8, z - 6, 3 * BRICK, 10, 1, C.black, 2);
  batch.plate(9, z - 6, 4 * BRICK, 2, 1, C.screen);
  batch.plate(12, z - 6, 4 * BRICK, 2, 1, C.amber);
  batch.plate(15, z - 6, 4 * BRICK, 2, 1, C.red);
  if (!mobile) {
    batch.brick(20, z - 2, 0, 2, 3, C.dark, 2);
  }
}

function serviceBuilding(
  batch: BrickBatch,
  sx: number,
  sz: number,
  color: number,
  height: number,
): void {
  batch.brick(sx, sz, 0, 3, 3, color, height);
  batch.plate(sx, sz, height * BRICK, 3, 3, C.lightGray);
  batch.plate(sx + 1, sz + 1, height * BRICK + PLATE, 1, 1, C.screen);
}

function buildArchitecture(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z);
  serviceBuilding(batch, 6, z - 6, C.cyan, 3);
  serviceBuilding(batch, 12, z - 8, C.amber, 4);
  serviceBuilding(batch, 18, z - 5, C.white, 3);
  serviceBuilding(batch, 8, z + 3, C.violet, 5);
  serviceBuilding(batch, 16, z + 4, C.green, 3);
  // Connecting roads
  for (let x = 8; x <= 18; x++) batch.plate(x, z - 2, 0, 1, 1, C.path);
  for (let zz = z - 2; zz <= z + 4; zz++) batch.plate(13, zz, 0, 1, 1, C.path);
  if (!mobile) {
    batch.plate(10, z - 2, PLATE, 1, 1, C.cyan);
    batch.plate(15, z + 1, PLATE, 1, 1, C.amber);
    tree(batch, 21, z + 8);
  }
}

function buildInvisible(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.navy);
  // Recessed rack rows
  for (let row = 0; row < 4; row++) {
    const sz = z - 8 + row * 4;
    batch.brick(6, sz, 0, 14, 2, C.black, 4);
    for (let x = 7; x < 19; x += 2) {
      const status = [C.cyan, C.lime, C.amber, C.violet][(x + row) % 4];
      batch.plate(x, sz, 4 * BRICK, 1, 1, status);
    }
  }
  // Pipe run
  for (let x = 6; x < 20; x++) batch.plate(x, z + 8, 0, 1, 1, C.gray);
  if (!mobile) {
    batch.brick(20, z - 10, 0, 2, 2, C.gray, 6);
    batch.plate(20, z - 10, 6 * BRICK, 2, 2, C.cyan);
  }
}

function buildAI(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.grassDark);
  const heights = [3, 5, 7, 4, 6];
  heights.forEach((h, i) => {
    const sx = 6 + i * 3;
    batch.brick(sx, z - 3, 0, 2, 2, C.violet, h);
    batch.plate(sx, z - 3, h * BRICK, 2, 2, C.magenta);
    batch.plate(sx, z - 3, h * BRICK + PLATE, 1, 1, C.screen);
  });
  // Data bridge
  batch.brick(7, z + 3, 3 * BRICK, 12, 1, C.dark, 1);
  batch.plate(8, z + 3, 4 * BRICK, 10, 1, C.cyan);
  if (!mobile) {
    batch.brick(6, z + 7, 0, 3, 3, C.navy, 2);
    batch.brick(17, z + 6, 0, 3, 3, C.navy, 3);
    tree(batch, 21, z - 9);
  }
}

function pavilion(
  batch: BrickBatch,
  sx: number,
  sz: number,
  roof: number,
): void {
  batch.walls(sx, sz, 0, 5, 5, C.white, 3);
  batch.plate(sx, sz, 3 * BRICK, 5, 5, roof);
  batch.brick(sx + 2, sz, 0, 1, 1, C.tan, 2);
}

function buildProjects(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z);
  pavilion(batch, 5, z - 8, C.cyan);
  pavilion(batch, 12, z - 2, C.amber);
  pavilion(batch, 18, z + 4, C.violet);
  if (!mobile) {
    tree(batch, 6, z + 8, true);
    tree(batch, 21, z - 10);
    lamp(batch, 11, z + 8);
  }
}

function buildPhilosophy(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.grass);
  // Plaza ring
  for (let x = 8; x <= 18; x++) {
    batch.plate(x, z - 6, 0, 1, 1, C.path);
    batch.plate(x, z + 6, 0, 1, 1, C.path);
  }
  for (let zz = z - 5; zz <= z + 5; zz++) {
    batch.plate(8, zz, 0, 1, 1, C.path);
    batch.plate(18, zz, 0, 1, 1, C.path);
  }
  // Central monument — abstract column, no character figure
  batch.brick(12, z - 1, 0, 3, 3, C.white, 2);
  batch.brick(13, z, 2 * BRICK, 1, 1, C.cyan, 5);
  batch.plate(12, z - 1, 7 * BRICK, 3, 3, C.tan);
  // Benches
  batch.brick(9, z + 3, 0, 3, 1, C.brown, 1);
  batch.brick(15, z - 4, 0, 3, 1, C.brown, 1);
  if (!mobile) {
    tree(batch, 6, z - 9, true);
    tree(batch, 21, z + 9, true);
    tree(batch, 6, z + 9);
    tree(batch, 21, z - 9);
  }
}

function buildContact(batch: BrickBatch, z: number, mobile: boolean): void {
  districtPad(batch, z, C.grassDark);
  // Desk
  batch.brick(8, z - 2, 0, 6, 3, C.brown, 2);
  batch.plate(8, z - 2, 2 * BRICK, 6, 3, C.tan);
  batch.plate(10, z - 1, 2 * BRICK + PLATE, 2, 1, C.white);
  // Mailbox
  batch.brick(16, z + 2, 0, 2, 2, C.cyan, 3);
  batch.plate(16, z + 2, 3 * BRICK, 2, 2, C.navy);
  batch.plate(16, z + 3, 2 * BRICK, 2, 1, C.yellow);
  // Outgoing parcels
  batch.brick(7, z + 5, 0, 2, 2, C.orange, 1);
  batch.brick(10, z + 6, 0, 2, 2, C.amber, 2);
  batch.brick(13, z + 5, 0, 2, 2, C.red, 1);
  if (!mobile) {
    tree(batch, 20, z - 8, true);
    lamp(batch, 6, z + 8);
  }
}

const BUILDERS: Array<(batch: BrickBatch, z: number, mobile: boolean) => void> = [
  buildHero,
  buildCuriosity,
  buildCodeToSystem,
  buildProblems,
  buildArchitecture,
  buildInvisible,
  buildAI,
  buildProjects,
  buildPhilosophy,
  buildContact,
];

export function buildWorld(batch: BrickBatch, options: WorldBuildOptions): void {
  road(batch, options.mobile);
  BUILDERS.forEach((build, index) => {
    const z = districtOriginZ(index);
    build(batch, z, options.mobile);
    if (!options.mobile && index < BUILDERS.length - 1) {
      tree(batch, -6, z - 20, index % 2 === 0);
      tree(batch, 5, z - 28);
    }
  });
}
