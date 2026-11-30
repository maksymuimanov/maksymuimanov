import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const GAP = 26;
const RADIUS = 150;

/**
 * A measurement-grid of dots behind the hero that bends away from the cursor
 * and picks up the phosphor colour near it. Redraws only while the lens moves.
 */
export function DotField({ className }: { className?: string }) {
    const ref = useRef<HTMLCanvasElement>(null);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        let width = 0;
        let height = 0;
        let dots: { x: number; y: number }[] = [];
        let dim = "";
        let hot = "";
        const lens = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
        let frame = 0;

        const readColors = () => {
            const styles = getComputedStyle(canvas);
            dim = styles.getPropertyValue("--line-strong").trim();
            hot = styles.getPropertyValue("--phosphor").trim();
        };

        const resize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            dots = [];
            for (let y = GAP / 2; y < height; y += GAP) {
                for (let x = GAP / 2; x < width; x += GAP) dots.push({ x, y });
            }
            draw();
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = dim;
            const near: { x: number; y: number; f: number }[] = [];
            for (const dot of dots) {
                const dx = dot.x - lens.x;
                const dy = dot.y - lens.y;
                const dist = Math.hypot(dx, dy);
                if (dist < RADIUS) {
                    const f = 1 - dist / RADIUS;
                    const push = f * f * 12;
                    near.push({ x: dot.x + (dx / (dist || 1)) * push, y: dot.y + (dy / (dist || 1)) * push, f });
                    continue;
                }
                ctx.fillRect(dot.x - 0.75, dot.y - 0.75, 1.5, 1.5);
            }
            for (const dot of near) {
                ctx.globalAlpha = 0.25 + dot.f * 0.75;
                ctx.fillStyle = dot.f > 0.35 ? hot : dim;
                const size = 1.5 + dot.f * 1.5;
                ctx.fillRect(dot.x - size / 2, dot.y - size / 2, size, size);
            }
            ctx.globalAlpha = 1;
        };

        const step = () => {
            frame = 0;
            lens.x += (lens.tx - lens.x) * 0.18;
            lens.y += (lens.ty - lens.y) * 0.18;
            draw();
            if (Math.abs(lens.tx - lens.x) > 0.5 || Math.abs(lens.ty - lens.y) > 0.5) frame = requestAnimationFrame(step);
        };

        const onPointerMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            const rect = canvas.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const inside = x > -RADIUS && y > -RADIUS && x < rect.width + RADIUS && y < rect.height + RADIUS;
            lens.tx = inside ? x : -9999;
            lens.ty = inside ? y : -9999;
            if (lens.x < -5000) {
                lens.x = lens.tx;
                lens.y = lens.ty;
            }
            if (!frame) frame = requestAnimationFrame(step);
        };

        readColors();
        resize();
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        // Re-read the palette when the theme class on <html> changes.
        const themeObserver = new MutationObserver(() => {
            readColors();
            draw();
        });
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
        if (!reduceMotion) window.addEventListener("pointermove", onPointerMove, { passive: true });

        return () => {
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            themeObserver.disconnect();
            window.removeEventListener("pointermove", onPointerMove);
        };
    }, [reduceMotion]);

    return (
        <canvas
            ref={ref}
            aria-hidden="true"
            className={cn("pointer-events-none absolute inset-0 size-full [mask-image:radial-gradient(ellipse_at_65%_50%,black_20%,transparent_75%)]", className)}
        />
    );
}
