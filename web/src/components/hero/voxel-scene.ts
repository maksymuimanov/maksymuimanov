import { Box, Camera, Mat4, Mesh, Program, Renderer, Transform, Vec3 } from "ogl";
import { BIRD_PALETTE, buildBirdVoxels } from "@/lib/bird";

/*
 * The pixel-bird mascot as a sculpture of bits, rendered with instancing.
 *
 * Every voxel face carries a procedurally drawn 0 or 1 that flips over time,
 * and a scan plane sweeps up through the model, lighting the bits it passes.
 * All per-voxel motion (fly-in assembly, cursor repulsion, idle breathing,
 * scroll scatter) runs in the vertex shader; the CPU only updates uniforms.
 *  - dark  → forest-black voxels, emerald seams, phosphor bits
 *  - light → a paper/ink technical drawing with cross-hatched shadows
 */

const vertex = /* glsl */ `#version 300 es
precision highp float;

in vec3 position;
in vec3 normal;
in vec2 uv;
in vec3 aHome;
in vec3 aScatter;
in vec4 aData; // x: seed, y: kind (0 body, 1 eye, 2 eye light, 3 beak/feet), z: assembly delay, w: id

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
uniform float uTime;
uniform float uAssemble;
uniform float uScatter;
uniform float uCube;
uniform vec3 uPointer;
uniform float uPointerForce;

out vec3 vNormal;
out vec3 vObjNormal;
out vec2 vUv;
out vec3 vHome;
out vec3 vViewPos;
out float vKind;
out float vSeed;
out float vId;

float easeOutBack(float t) {
    float c1 = 1.4;
    float c3 = c1 + 1.0;
    return 1.0 + c3 * pow(t - 1.0, 3.0) + c1 * pow(t - 1.0, 2.0);
}

void main() {
    float seed = aData.x;

    // Assembly: each voxel flies in from a scattered start, staggered bottom-up.
    float t = clamp(uAssemble * 1.8 - aData.z, 0.0, 1.0);
    float e = easeOutBack(t);
    vec3 start = aHome + aScatter * (16.0 + seed * 12.0);
    vec3 p = mix(start, aHome, e);

    // Idle breathing.
    p += aScatter * 0.05 * sin(uTime * 1.5 + seed * 6.2831);

    // Cursor repulsion (pointer is already in object space).
    vec2 d = p.xy - uPointer.xy;
    float force = smoothstep(4.2, 0.0, length(d)) * uPointerForce;
    p.xy += normalize(d + 1e-4) * force * 0.9;
    p.z += force * (1.4 + seed * 1.6) * (aHome.z >= 0.0 ? 1.0 : -1.0);

    // Scroll scatter: the sculpture dissolves into loose bits as the hero leaves the viewport.
    p += aScatter * uScatter * (5.0 + seed * 16.0);

    float scale = uCube * mix(1.0, 0.6, uScatter) * mix(0.25, 1.0, clamp(t * 1.4, 0.0, 1.0));
    vec3 local = position * scale;
    float angle = (1.0 - t) * 4.0 * (seed - 0.5) + uScatter * 5.0 * (seed - 0.5) + force * (seed - 0.5);
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    local.xz = rot * local.xz;
    vec3 n = normal;
    n.xz = rot * n.xz;

    vec4 mv = modelViewMatrix * vec4(p + local, 1.0);
    vViewPos = mv.xyz;
    vNormal = normalize(normalMatrix * n);
    vObjNormal = normal;
    vUv = uv;
    vHome = aHome;
    vKind = aData.y;
    vSeed = seed;
    vId = aData.w;
    gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `#version 300 es
precision highp float;

in vec3 vNormal;
in vec3 vObjNormal;
in vec2 vUv;
in vec3 vHome;
in vec3 vViewPos;
in float vKind;
in float vSeed;
in float vId;

uniform float uTime;
uniform float uTheme; // 0 = dark, 1 = light
uniform float uDpr;
uniform float uScan;   // y position of the scan plane (object space)
uniform float uScanOn; // 0 when motion is reduced
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uFace;
uniform vec3 uEdge;
uniform vec3 uPhosphor;
uniform vec3 uAmber;

out vec4 fragColor;

float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

// Anti-aliased "0" (an oval ring) or "1" (a bar with a small flag) inside a face's UV square.
float digit(vec2 uv, float bit) {
    vec2 p = uv - 0.5;
    float aa = fwidth(p.x) * 1.5;
    if (bit < 0.5) {
        float r = length(p / vec2(0.15, 0.23));
        float ring = abs(r - 1.0) * 0.17;
        return 1.0 - smoothstep(0.03 - aa, 0.03 + aa, ring);
    }
    float bar = max(abs(p.x - 0.01) - 0.035, abs(p.y) - 0.23);
    vec2 q = p - vec2(-0.05, 0.17);
    float flag = max(abs(q.x + q.y * 0.6) - 0.06, abs(q.y) - 0.035);
    return 1.0 - smoothstep(-aa, aa, min(bar, flag));
}

void main() {
    vec3 n = normalize(vNormal);
    vec3 lightDir = normalize(vec3(-0.45, 0.7, 0.55));
    float ndl = max(dot(n, lightDir), 0.0);
    vec3 viewDir = normalize(-vViewPos);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

    // Face edges, roughly constant in screen pixels.
    vec2 fw = fwidth(vUv);
    vec2 inner = smoothstep(fw * 0.5, fw * 1.7, vUv) * smoothstep(fw * 0.5, fw * 1.7, 1.0 - vUv);
    float edge = 1.0 - inner.x * inner.y;

    // Which of the six faces this fragment is on, to give every face its own bit.
    vec3 an = abs(vObjNormal);
    float faceId = an.x > 0.5 ? (vObjNormal.x > 0.0 ? 0.0 : 1.0) : an.y > 0.5 ? (vObjNormal.y > 0.0 ? 2.0 : 3.0) : (vObjNormal.z > 0.0 ? 4.0 : 5.0);
    float tick = floor(uTime * 0.7 + vSeed * 17.0);
    float bit = step(0.5, hash(vec2(vId * 7.0 + faceId, tick)));
    float glyph = digit(vUv, bit);

    // The scan plane: a band that lights up the bits it passes.
    float scan = smoothstep(1.6, 0.0, abs(vHome.y - uScan)) * uScanOn;
    float blink = step(0.93, hash(vec2(vId, floor(uTime * 0.5)))) * uScanOn;

    bool eye = vKind > 0.5 && vKind < 1.5;
    bool eyeLight = vKind > 1.5 && vKind < 2.5;
    bool limb = vKind > 2.5;

    // --- Dark: forest-black voxels, emerald seams, phosphor bits.
    vec3 tint = limb ? uAmber : uEdge;
    vec3 face = uFace * (0.45 + 0.75 * ndl) + tint * fresnel * 0.12;
    if (eye) face = vec3(0.012, 0.018, 0.014);
    if (eyeLight) face = uPhosphor * (0.55 + 0.45 * ndl);
    float bitStrength = eye || eyeLight ? 0.0 : mix(0.28, 1.0, max(scan, blink));
    vec3 bitColor = limb ? uAmber : mix(uEdge, uPhosphor, max(scan, blink));
    vec3 dark = mix(face, bitColor, glyph * bitStrength);
    vec3 seam = (limb ? uAmber : mix(uEdge * 0.75, uPhosphor, scan)) * (eye ? 0.35 : 1.0);
    dark = mix(dark, seam, edge * 0.9);

    // --- Light: paper faces, ink outlines, hatching in shadow, bits printed faintly.
    float shade = 0.3 + 0.7 * ndl;
    vec3 ink = limb ? uAmber : uInk;
    vec3 paper = uPaper;
    if (eye) paper = uInk;
    if (eyeLight) paper = mix(uPaper, uPhosphor, 0.35);
    float coord = (gl_FragCoord.x + gl_FragCoord.y) / (5.0 * uDpr);
    float tri = abs(fract(coord) - 0.5) * 2.0;
    float hatchLine = 1.0 - smoothstep(0.22, 0.42, tri);
    float hatchAmount = smoothstep(0.78, 0.32, shade);
    vec3 light = mix(paper, uInk, hatchLine * hatchAmount * 0.7);
    light *= mix(0.92, 1.0, shade);
    light = mix(light, mix(ink, uPhosphor * 0.7, scan * 0.6), glyph * (eye ? 0.0 : mix(0.22, 0.8, max(scan, blink))));
    light = mix(light, mix(ink, uPhosphor * 0.6, scan), edge);

    fragColor = vec4(mix(dark, light, uTheme), 1.0);
}
`;

export type SceneTheme = "light" | "dark";

export type SceneTelemetry = { fps: number; rotX: number; rotY: number; count: number };

const rgb = (hex: string) => {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
};

const COLORS = {
    ink: rgb("#0b140f"),
    paper: rgb("#f7faf7"),
    face: rgb("#13241a"),
    edgeDark: rgb("#00c978"),
    edgeLight: rgb("#007d48"),
    phosphor: rgb("#39ff88"),
    amberDark: rgb("#ffb547"),
    amberLight: rgb("#9a6200"),
};

/** Maps a sprite colour to the voxel's role in the shader. */
const KIND_BY_COLOR: Record<string, number> = {
    [BIRD_PALETTE.E]: 1,
    [BIRD_PALETTE.D]: 2,
    [BIRD_PALETTE.F]: 3,
    [BIRD_PALETTE.G]: 3,
};

/** Deterministic pseudo-random numbers so the sculpture is identical on every visit. */
function mulberry32(seed: number) {
    let a = seed;
    return () => {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

type SceneOptions = {
    theme: SceneTheme;
    reducedMotion: boolean;
    onTelemetry?: (telemetry: SceneTelemetry) => void;
};

export class VoxelBirdScene {
    readonly count: number;
    private canvas: HTMLCanvasElement;
    private renderer: Renderer;
    private camera: Camera;
    private scene: Transform;
    private mesh: Mesh;
    private program: Program;
    private resizeObserver: ResizeObserver;
    private intersectionObserver: IntersectionObserver;
    private onTelemetry?: (telemetry: SceneTelemetry) => void;
    private frame = 0;
    private visible = true;
    private reducedMotion: boolean;
    private startTime = performance.now();
    private lastTime = performance.now();
    private elapsed = 0;
    private telemetryAt = 0;
    private frames = 0;

    private pointer = { x: 0, y: 0, active: false };
    private smoothPointer = { x: 0, y: 0 };
    private pointerForce = 0;
    private themeTarget: number;
    private theme: number;
    private scatterTarget = 0;
    private scatter = 0;
    private assemble = 0;

    private readonly ndcNear = new Vec3();
    private readonly ndcFar = new Vec3();
    private readonly objectPointer = new Vec3();
    private readonly inverseWorld = new Mat4();

    constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
        this.canvas = canvas;
        this.reducedMotion = options.reducedMotion;
        this.onTelemetry = options.onTelemetry;
        this.themeTarget = options.theme === "light" ? 1 : 0;
        this.theme = this.themeTarget;
        if (this.reducedMotion) this.assemble = 1;

        this.renderer = new Renderer({
            canvas,
            alpha: true,
            antialias: true,
            dpr: Math.min(window.devicePixelRatio || 1, 2),
            webgl: 2,
            powerPreference: "high-performance",
        });
        if (!this.renderer.isWebgl2) throw new Error("WebGL2 is not available");

        const gl = this.renderer.gl;
        gl.clearColor(0, 0, 0, 0);

        this.camera = new Camera(gl, { fov: 26, near: 1, far: 200 });
        this.scene = new Transform();

        const voxels = buildBirdVoxels();
        const random = mulberry32(1609);
        this.count = voxels.length;
        const home = new Float32Array(this.count * 3);
        const scatter = new Float32Array(this.count * 3);
        const data = new Float32Array(this.count * 4);

        voxels.forEach((voxel, i) => {
            home.set([voxel.x - 7.5, -(voxel.y - 8.5), voxel.z], i * 3);

            // Random direction biased away from the centre so the scatter reads as an explosion.
            const theta = random() * Math.PI * 2;
            const phi = Math.acos(2 * random() - 1);
            const dir = new Vec3(Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi));
            const outward = new Vec3(voxel.x - 7.5, -(voxel.y - 8.5), voxel.z).normalize();
            dir.add(outward.scale(0.8)).normalize();
            scatter.set([dir.x, dir.y, dir.z], i * 3);

            const seed = random();
            const kind = voxel.feature ? (KIND_BY_COLOR[voxel.color] ?? 0) : 0;
            const delay = (voxel.y / 16) * 0.55 + seed * 0.25;
            data.set([seed, kind, delay, i], i * 4);
        });

        const geometry = new Box(gl, { width: 1, height: 1, depth: 1 });
        geometry.addAttribute("aHome", { instanced: 1, size: 3, data: home });
        geometry.addAttribute("aScatter", { instanced: 1, size: 3, data: scatter });
        geometry.addAttribute("aData", { instanced: 1, size: 4, data });

        const light = this.theme === 1;
        this.program = new Program(gl, {
            vertex,
            fragment,
            uniforms: {
                uTime: { value: 0 },
                uAssemble: { value: this.assemble },
                uScatter: { value: 0 },
                uCube: { value: 0.9 },
                uPointer: { value: new Vec3(999, 999, 0) },
                uPointerForce: { value: 0 },
                uTheme: { value: this.theme },
                uDpr: { value: this.renderer.dpr },
                uScan: { value: -20 },
                uScanOn: { value: this.reducedMotion ? 0 : 1 },
                uInk: { value: COLORS.ink },
                uPaper: { value: COLORS.paper },
                uFace: { value: COLORS.face },
                uEdge: { value: light ? COLORS.edgeLight : COLORS.edgeDark },
                uPhosphor: { value: COLORS.phosphor },
                uAmber: { value: light ? COLORS.amberLight : COLORS.amberDark },
            },
        });

        this.mesh = new Mesh(gl, { geometry, program: this.program });
        this.mesh.setParent(this.scene);

        this.resizeObserver = new ResizeObserver(() => this.resize());
        this.resizeObserver.observe(canvas.parentElement ?? canvas);
        this.intersectionObserver = new IntersectionObserver(([entry]) => {
            this.visible = entry.isIntersecting;
            if (this.visible) this.requestFrame();
        });
        this.intersectionObserver.observe(canvas);

        window.addEventListener("pointermove", this.onPointerMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", this.onPointerLeave);
        document.addEventListener("visibilitychange", this.onVisibilityChange);

        this.resize();
        this.requestFrame();
    }

    setTheme(theme: SceneTheme) {
        const light = theme === "light";
        this.themeTarget = light ? 1 : 0;
        this.program.uniforms.uEdge.value = light ? COLORS.edgeLight : COLORS.edgeDark;
        this.program.uniforms.uAmber.value = light ? COLORS.amberLight : COLORS.amberDark;
        if (this.reducedMotion) this.theme = this.themeTarget;
        this.requestFrame();
    }

    /** 0 → sculpture intact, 1 → fully dissolved. Driven by the hero's scroll progress. */
    setScatter(value: number) {
        this.scatterTarget = Math.min(Math.max(value, 0), 1);
        if (this.reducedMotion) this.scatter = this.scatterTarget;
        this.requestFrame();
    }

    dispose() {
        cancelAnimationFrame(this.frame);
        this.resizeObserver.disconnect();
        this.intersectionObserver.disconnect();
        window.removeEventListener("pointermove", this.onPointerMove);
        document.documentElement.removeEventListener("pointerleave", this.onPointerLeave);
        document.removeEventListener("visibilitychange", this.onVisibilityChange);
        // Free GPU resources but keep the context alive: React StrictMode (and HMR)
        // re-mounts onto the same <canvas>, which would otherwise inherit a lost context.
        this.mesh.geometry.remove();
        this.program.remove();
    }

    private onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || this.reducedMotion) return;
        const rect = this.canvas.getBoundingClientRect();
        this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
        this.pointer.active = Math.abs(this.pointer.x) < 1.6 && Math.abs(this.pointer.y) < 1.6;
        this.requestFrame();
    };

    private onPointerLeave = () => {
        this.pointer.active = false;
    };

    private onVisibilityChange = () => {
        if (!document.hidden) {
            this.lastTime = performance.now();
            this.requestFrame();
        }
    };

    private resize() {
        const parent = this.canvas.parentElement;
        if (!parent) return;
        const { width, height } = parent.getBoundingClientRect();
        if (width === 0 || height === 0) return;
        this.renderer.setSize(width, height);
        const aspect = width / height;
        this.camera.perspective({ aspect });
        // Fit roughly 22 units vertically, and keep the bird inside narrow viewports too.
        const halfFov = (this.camera.fov * Math.PI) / 360;
        const fitHeight = 11 / Math.tan(halfFov);
        const fitWidth = 10.5 / (Math.tan(halfFov) * aspect);
        this.camera.position.set(0, 0, Math.max(fitHeight, fitWidth));
        this.camera.lookAt([0, 0, 0]);
        this.camera.updateMatrixWorld();
        this.requestFrame();
    }

    private requestFrame() {
        if (this.frame) return;
        this.frame = requestAnimationFrame(this.tick);
    }

    private tick = (now: number) => {
        this.frame = 0;
        const dt = Math.min((now - this.lastTime) / 1000, 1 / 20);
        this.lastTime = now;
        if (!this.reducedMotion) this.elapsed += dt;

        const damp = (current: number, target: number, lambda: number) =>
            current + (target - current) * (1 - Math.exp(-lambda * dt));

        if (!this.reducedMotion) {
            const sinceStart = (now - this.startTime) / 1000;
            this.assemble = Math.min(Math.max((sinceStart - 0.25) / 2.2, 0), 1);
            this.smoothPointer.x = damp(this.smoothPointer.x, this.pointer.active ? this.pointer.x : 0, 4);
            this.smoothPointer.y = damp(this.smoothPointer.y, this.pointer.active ? this.pointer.y : 0, 4);
            this.pointerForce = damp(this.pointerForce, this.pointer.active ? 1 : 0, 5);
        }
        this.theme = damp(this.theme, this.themeTarget, 9);
        this.scatter = this.reducedMotion ? this.scatterTarget : damp(this.scatter, this.scatterTarget, 7);

        // Orientation: a three-quarter view that leans toward the cursor and sways when idle.
        const sway = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.4) * 0.12;
        this.mesh.rotation.y = -0.55 + this.smoothPointer.x * 0.5 + sway;
        this.mesh.rotation.x = 0.16 - this.smoothPointer.y * 0.3;
        this.mesh.rotation.z = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.3) * 0.03;
        this.mesh.position.y = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.9) * 0.25;
        this.scene.updateMatrixWorld();

        this.updateObjectPointer();

        // Scan plane: sweeps bottom → top over ~3.2 s, then rests for ~2.4 s.
        const cycle = (this.elapsed + 1.2) % 5.6;
        const scanY = cycle < 3.2 ? -10 + (cycle / 3.2) * 20 : -20;

        const u = this.program.uniforms;
        u.uTime.value = this.elapsed;
        u.uAssemble.value = this.assemble;
        u.uScatter.value = this.scatter;
        u.uPointerForce.value = this.pointerForce;
        u.uTheme.value = this.theme;
        u.uScan.value = scanY;

        this.renderer.render({ scene: this.scene, camera: this.camera });
        this.reportTelemetry(now);

        const settling =
            Math.abs(this.theme - this.themeTarget) > 0.001 || Math.abs(this.scatter - this.scatterTarget) > 0.001;
        const animating = !this.reducedMotion && !document.hidden && this.visible;
        if (animating || settling) this.requestFrame();
    };

    /** Reports live viewport readouts a few times per second (cheap for React: callers write to the DOM). */
    private reportTelemetry(now: number) {
        this.frames++;
        if (!this.onTelemetry || now - this.telemetryAt < 250) return;
        const fps = this.telemetryAt ? (this.frames * 1000) / (now - this.telemetryAt) : 0;
        this.telemetryAt = now;
        this.frames = 0;
        const toDeg = (rad: number) => (rad * 180) / Math.PI;
        this.onTelemetry({ fps, rotX: toDeg(this.mesh.rotation.x), rotY: toDeg(this.mesh.rotation.y), count: this.count });
    }

    /** Casts the pointer onto the z = 0 plane and expresses it in the mesh's local space. */
    private updateObjectPointer() {
        if (this.pointerForce < 0.001) return;
        this.camera.unproject(this.ndcNear.set(this.pointer.x, this.pointer.y, -1));
        this.camera.unproject(this.ndcFar.set(this.pointer.x, this.pointer.y, 1));
        const dir = this.ndcFar.sub(this.ndcNear).normalize();
        if (Math.abs(dir.z) < 1e-5) return;
        const distance = -this.ndcNear.z / dir.z;
        this.objectPointer.copy(this.ndcNear).add(dir.scale(distance));
        this.inverseWorld.inverse(this.mesh.worldMatrix);
        this.objectPointer.applyMatrix4(this.inverseWorld);
        (this.program.uniforms.uPointer.value as Vec3).copy(this.objectPointer);
    }
}
