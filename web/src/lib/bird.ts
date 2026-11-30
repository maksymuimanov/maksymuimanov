/**
 * The 16×16 pixel bird used as the site's favicon and mascot (public/m.png),
 * transcribed so it can be drawn as crisp SVG pixels or extruded into voxels.
 */
export const BIRD_ROWS = [
    "................",
    "................",
    "......AABB......",
    "....CABBBBBB....",
    "...CABBBBBBBB...",
    "...AABDEBBBDE...",
    "..AABBEEBBBEEB..",
    "..ABBBBBBBBBBB..",
    ".ABBBBBFGGGGGGF.",
    ".ABBABBBGFFFFFA.",
    ".ABAAAABBBBBAAA.",
    ".CCCACAAAAAAC...",
    "....CCCCAACC....",
    ".....CCCCCC.....",
    ".....G....G.....",
    ".....GG...GG....",
] as const;

export const BIRD_PALETTE: Record<string, string> = {
    A: "#f5b31b",
    B: "#fad625",
    C: "#f08f11",
    D: "#fff4c0",
    E: "#1a1410",
    F: "#f07313",
    G: "#e35a10",
};

/** Pixels that carry "features" (eyes, beak, feet) rather than body colour. */
const FEATURE_KEYS = new Set(["D", "E", "F", "G"]);

export type Voxel = {
    x: number;
    y: number;
    z: number;
    color: string;
    feature: boolean;
};

const hasPixel = (x: number, y: number) =>
    y >= 0 && y < BIRD_ROWS.length && x >= 0 && x < BIRD_ROWS[y].length && BIRD_ROWS[y][x] !== ".";

/**
 * Extrudes the sprite into a rounded voxel sculpture: pixels further from the
 * silhouette edge get more depth layers, so the body bulges like a pillow while
 * the beak and feet stay thin. Eyes are only painted on the outer faces.
 */
export function buildBirdVoxels(): Voxel[] {
    const height = BIRD_ROWS.length;
    const width = BIRD_ROWS[0].length;

    // Distance (in pixels) to the nearest empty pixel — a tiny BFS distance transform.
    const dist: number[][] = Array.from({ length: height }, () => Array(width).fill(Infinity));
    const queue: [number, number][] = [];
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!hasPixel(x, y)) {
                dist[y][x] = 0;
                queue.push([x, y]);
            }
        }
    }
    for (let head = 0; head < queue.length; head++) {
        const [x, y] = queue[head];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
            if (dist[ny][nx] > dist[y][x] + 1) {
                dist[ny][nx] = dist[y][x] + 1;
                queue.push([nx, ny]);
            }
        }
    }

    const voxels: Voxel[] = [];
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const key = BIRD_ROWS[y][x];
            if (key === ".") continue;
            const feature = FEATURE_KEYS.has(key);
            const isEye = key === "D" || key === "E";
            const isLimb = key === "F" || key === "G";
            const halfDepth = isLimb ? 0 : Math.min(dist[y][x], 4) - 1;
            for (let z = -halfDepth; z <= halfDepth; z++) {
                const outer = Math.abs(z) === halfDepth;
                const paintFeature = isEye ? outer : feature;
                voxels.push({
                    x,
                    y,
                    z,
                    color: paintFeature ? BIRD_PALETTE[key] : isEye ? BIRD_PALETTE.B : BIRD_PALETTE[key],
                    feature: paintFeature,
                });
            }
        }
    }
    return voxels;
}
