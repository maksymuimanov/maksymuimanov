import { Box, Camera, Mat4, Mesh, Program, Renderer, Transform, Vec3 } from "ogl";
import { buildBirdVoxels } from "@/lib/bird";

/*
 * A voxel sculpture of the pixel-bird mascot, rendered with instancing.
 *
 * Every per-voxel motion (fly-in assembly, cursor repulsion, idle breathing,
 * scroll scatter) is computed in the vertex shader, so the CPU only updates a
 * handful of uniforms per frame. The same geometry is shaded two ways:
 *  - dark  → lit, coloured voxels with glowing seams
 *  - light → a paper/ink technical drawing with cross-hatched shadows
 */

const vertex = /* glsl */ `#version 300 es
precision highp float;

in vec3 position;
in vec3 normal;
in vec2 uv;
in vec3 aHome;
in vec3 aColor;
in vec3 aScatter;
in vec4 aData; // x: seed, y: feature flag, z: assembly delay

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
out vec2 vUv;
out vec3 vColor;
out float vFeature;
out float vPulse;
out vec3 vViewPos;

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
    p += aScatter * 0.06 * sin(uTime * 1.5 + seed * 6.2831);

    // Cursor repulsion (pointer is already in object space).
    vec2 d = p.xy - uPointer.xy;
    float force = smoothstep(4.2, 0.0, length(d)) * uPointerForce;
    p.xy += normalize(d + 1e-4) * force * 0.9;
    p.z += force * (1.4 + seed * 1.6) * (aHome.z >= 0.0 ? 1.0 : -1.0);

    // Scroll scatter: the sculpture dissolves as the hero leaves the viewport.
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
    vUv = uv;
    vColor = aColor;
    vFeature = aData.y;

    // Occasional "signal" flashes travelling diagonally through the body.
    float wave = sin(uTime * 0.8 - (aHome.x * 0.32 + aHome.y * 0.22));
    vPulse = smoothstep(0.94, 1.0, wave) * step(0.6, fract(seed * 13.7));

    gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `#version 300 es
precision highp float;

in vec3 vNormal;
in vec2 vUv;
in vec3 vColor;
in float vFeature;
in float vPulse;
in vec3 vViewPos;

uniform float uTheme; // 0 = dark, 1 = light
uniform float uDpr;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uAccent;

out vec4 fragColor;

void main() {
    vec3 n = normalize(vNormal);
    vec3 lightDir = normalize(vec3(-0.45, 0.7, 0.55));
    float ndl = max(dot(n, lightDir), 0.0);
    vec3 viewDir = normalize(-vViewPos);
    float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);

    // Anti-aliased face edges, roughly constant in screen pixels.
    vec2 fw = fwidth(vUv);
    vec2 inner = smoothstep(fw * 0.5, fw * 1.7, vUv) * smoothstep(fw * 0.5, fw * 1.7, 1.0 - vUv);
    float edge = 1.0 - inner.x * inner.y;

    // Dark theme: lit voxel, warm rim, glowing seams.
    // Warm, burnt-orange shadows instead of plain darkening (which turns yellow olive).
    vec3 shadowTint = vColor * vec3(0.62, 0.3, 0.12);
    vec3 darkFace = mix(shadowTint * 0.55, vColor * 1.05, ndl);
    darkFace += uAccent * fresnel * 0.45;
    darkFace += vec3(1.0, 0.86, 0.62) * vPulse * 0.75;
    vec3 darkEdge = mix(vColor, vec3(1.0, 0.95, 0.85), 0.55);
    vec3 dark = mix(darkFace, darkEdge, edge * 0.9);

    // Light theme: paper faces, ink outlines, hatching in shadow.
    float shade = 0.3 + 0.7 * ndl;
    vec3 paper = mix(uPaper, vColor, mix(0.22, 0.95, vFeature));
    float coord = (gl_FragCoord.x + gl_FragCoord.y) / (5.0 * uDpr);
    float tri = abs(fract(coord) - 0.5) * 2.0;
    float hatchLine = 1.0 - smoothstep(0.22, 0.42, tri);
    float hatchAmount = smoothstep(0.78, 0.32, shade);
    vec3 light = mix(paper, uInk, hatchLine * hatchAmount * 0.8);
    light *= mix(0.9, 1.0, shade);
    light = mix(light, uInk, edge);

    fragColor = vec4(mix(dark, light, uTheme), 1.0);
}
`;

export type SceneTheme = "light" | "dark";

const THEME_COLORS = {
    ink: [0.078, 0.071, 0.063],
    paper: [0.957, 0.945, 0.918],
    accentDark: [1.0, 0.478, 0.11],
    accentLight: [0.878, 0.337, 0.059],
};

const hexToRgb = (hex: string) => {
    const value = parseInt(hex.slice(1), 16);
    return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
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
};

export class VoxelBirdScene {
    private renderer: Renderer;
    private camera: Camera;
    private scene: Transform;
    private mesh: Mesh;
    private program: Program;
    private resizeObserver: ResizeObserver;
    private intersectionObserver: IntersectionObserver;
    private frame = 0;
    private visible = true;
    private reducedMotion: boolean;
    private startTime = performance.now();
    private lastTime = performance.now();
    private elapsed = 0;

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

    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement, options: SceneOptions) {
        this.canvas = canvas;
        this.reducedMotion = options.reducedMotion;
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
        const count = voxels.length;
        const home = new Float32Array(count * 3);
        const color = new Float32Array(count * 3);
        const scatter = new Float32Array(count * 3);
        const data = new Float32Array(count * 4);

        voxels.forEach((voxel, i) => {
            home.set([voxel.x - 7.5, -(voxel.y - 8.5), voxel.z], i * 3);
            color.set(hexToRgb(voxel.color), i * 3);

            // Random direction biased away from the centre so the scatter reads as an explosion.
            const theta = random() * Math.PI * 2;
            const phi = Math.acos(2 * random() - 1);
            const dir = new Vec3(Math.sin(phi) * Math.cos(theta), Math.sin(phi) * Math.sin(theta), Math.cos(phi));
            const outward = new Vec3(voxel.x - 7.5, -(voxel.y - 8.5), voxel.z).normalize();
            dir.add(outward.scale(0.8)).normalize();
            scatter.set([dir.x, dir.y, dir.z], i * 3);

            const seed = random();
            const delay = (voxel.y / 16) * 0.55 + seed * 0.25;
            data.set([seed, voxel.feature ? 1 : 0, delay, 0], i * 4);
        });

        const geometry = new Box(gl, { width: 1, height: 1, depth: 1 });
        geometry.addAttribute("aHome", { instanced: 1, size: 3, data: home });
        geometry.addAttribute("aColor", { instanced: 1, size: 3, data: color });
        geometry.addAttribute("aScatter", { instanced: 1, size: 3, data: scatter });
        geometry.addAttribute("aData", { instanced: 1, size: 4, data });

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
                uInk: { value: THEME_COLORS.ink },
                uPaper: { value: THEME_COLORS.paper },
                uAccent: { value: this.theme ? THEME_COLORS.accentLight : THEME_COLORS.accentDark },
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
        this.themeTarget = theme === "light" ? 1 : 0;
        this.program.uniforms.uAccent.value = theme === "light" ? THEME_COLORS.accentLight : THEME_COLORS.accentDark;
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

        const u = this.program.uniforms;
        u.uTime.value = this.elapsed;
        u.uAssemble.value = this.assemble;
        u.uScatter.value = this.scatter;
        u.uPointerForce.value = this.pointerForce;
        u.uTheme.value = this.theme;

        this.renderer.render({ scene: this.scene, camera: this.camera });

        const settling =
            Math.abs(this.theme - this.themeTarget) > 0.001 || Math.abs(this.scatter - this.scatterTarget) > 0.001;
        const animating = !this.reducedMotion && !document.hidden && this.visible;
        if (animating || settling) this.requestFrame();
    };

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
