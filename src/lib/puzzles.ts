/**
 * Deterministic daily puzzle generator (zero downtime, zero external API limits).
 * Every puzzle is guaranteed mathematically solvable.
 */

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-${String(
    now.getUTCDate()
  ).padStart(2, "0")}`;
}

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ============================================================
// 1. CROWNS (Queens-style 6x6 no-touch region puzzle)
// ============================================================
export interface CrownsPuzzle {
  size: number;
  regions: number[][]; // 0..5 region id per cell
  solution: [number, number][]; // 1 crown per row/col/region, none touching
}

// Known valid 6x6 non-touching queen placements (rotated/mirrored per day)
const BASE_CROWNS_SOLUTIONS: number[][] = [
  [1, 3, 5, 0, 2, 4],
  [2, 5, 1, 4, 0, 3],
  [3, 0, 4, 1, 5, 2],
  [4, 2, 0, 5, 3, 1],
];

export function generateDailyCrowns(dateKey = getTodayKey()): CrownsPuzzle {
  const size = 6;
  const rand = mulberry32(hashString(`crowns-${dateKey}`));
  const base = BASE_CROWNS_SOLUTIONS[Math.floor(rand() * BASE_CROWNS_SOLUTIONS.length)];
  const mirror = rand() > 0.5;
  const solution: [number, number][] = base.map((c, r) => [r, mirror ? size - 1 - c : c]);

  // Grow 6 connected regions via seeded multi-source flood fill from each crown
  const regions: number[][] = Array.from({ length: size }, () => Array(size).fill(-1));
  const frontiers: [number, number][][] = solution.map(([r, c], id) => {
    regions[r][c] = id;
    return [[r, c]];
  });

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let unassigned = size * size - size;
  let guard = 0;
  while (unassigned > 0 && guard < 400) {
    guard++;
    const regionId = Math.floor(rand() * size);
    const frontier = frontiers[regionId];
    if (frontier.length === 0) continue;

    const pickIdx = Math.floor(rand() * frontier.length);
    const [cr, cc] = frontier[pickIdx];
    const neighbors = dirs
      .map(([dr, dc]) => [cr + dr, cc + dc] as [number, number])
      .filter(
        ([nr, nc]) =>
          nr >= 0 && nr < size && nc >= 0 && nc < size && regions[nr][nc] === -1
      );

    if (neighbors.length === 0) {
      frontier.splice(pickIdx, 1);
      continue;
    }

    const [nr, nc] = neighbors[Math.floor(rand() * neighbors.length)];
    regions[nr][nc] = regionId;
    frontier.push([nr, nc]);
    unassigned--;
  }

  return { size, regions, solution };
}

// ============================================================
// 2. PATH (Zip-style 5x5 continuous numbered path)
// ============================================================
export interface PathPuzzle {
  size: number;
  waypoints: Record<string, number>; // "r,c" -> 1..K
  maxNumber: number;
  solution: [number, number][];
}

// Verified 5x5 Hamiltonian snake paths
const BASE_ZIP_PATHS: [number, number][][] = [
  [
    [0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 4], [1, 3], [1, 2], [1, 1], [1, 0],
    [2, 0], [2, 1], [2, 2], [2, 3], [2, 4],
    [3, 4], [3, 3], [3, 2], [3, 1], [3, 0],
    [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
  ],
  [
    [0, 0], [1, 0], [2, 0], [3, 0], [4, 0],
    [4, 1], [3, 1], [2, 1], [1, 1], [0, 1],
    [0, 2], [1, 2], [2, 2], [3, 2], [4, 2],
    [4, 3], [3, 3], [2, 3], [1, 3], [0, 3],
    [0, 4], [1, 4], [2, 4], [3, 4], [4, 4],
  ],
];

export function generateDailyPath(dateKey = getTodayKey()): PathPuzzle {
  const size = 5;
  const rand = mulberry32(hashString(`path-${dateKey}`));
  let path = BASE_ZIP_PATHS[Math.floor(rand() * BASE_ZIP_PATHS.length)].map(
    ([r, c]) => [r, c] as [number, number]
  );

  // Randomize orientation cleanly (reverse / flip H / flip V)
  if (rand() > 0.5) path = path.reverse();
  if (rand() > 0.5) path = path.map(([r, c]) => [size - 1 - r, c]);
  if (rand() > 0.5) path = path.map(([r, c]) => [r, size - 1 - c]);

  // Place 6 waypoints evenly along the 25-cell path (always including start 0 and end 24)
  const indices = [0, 5, 10, 14, 19, 24];
  const waypoints: Record<string, number> = {};
  indices.forEach((pIdx, num) => {
    const [r, c] = path[pIdx];
    waypoints[`${r},${c}`] = num + 1;
  });

  return {
    size,
    waypoints,
    maxNumber: indices.length,
    solution: path,
  };
}

// ============================================================
// 3. MINI SUDOKU (6x6 with 2x3 boxes)
// ============================================================
export interface MiniSudokuPuzzle {
  size: number;
  given: (number | null)[][];
  solution: number[][];
}

const BASE_SUDOKU_6X6: number[][] = [
  [1, 2, 3, 4, 5, 6],
  [4, 5, 6, 1, 2, 3],
  [2, 3, 1, 5, 6, 4],
  [5, 6, 4, 2, 3, 1],
  [3, 1, 2, 6, 4, 5],
  [6, 4, 5, 3, 1, 2],
];

export function generateDailyMiniSudoku(dateKey = getTodayKey()): MiniSudokuPuzzle {
  const size = 6;
  const rand = mulberry32(hashString(`sudoku-${dateKey}`));

  // Permute digits 1..6 for fresh daily solution
  const perm = [1, 2, 3, 4, 5, 6];
  for (let i = perm.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }

  const solution = BASE_SUDOKU_6X6.map((row) => row.map((v) => perm[v - 1]));

  // Swap rows inside bands & cols inside stacks to preserve valid 2x3 boxes
  const swapBand = (b: number) => {
    if (rand() > 0.5) {
      const r0 = b * 2;
      [solution[r0], solution[r0 + 1]] = [solution[r0 + 1], solution[r0]];
    }
  };
  swapBand(0);
  swapBand(1);
  swapBand(2);

  // Reveal ~16 cells (balanced fun 60-second solve)
  const cells: [number, number][] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) cells.push([r, c]);
  }
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const given: (number | null)[][] = solution.map((r) => [...r]);
  const blanksToMake = 20;
  for (let i = 0; i < blanksToMake; i++) {
    const [r, c] = cells[i];
    given[r][c] = null;
  }

  return { size, given, solution };
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
