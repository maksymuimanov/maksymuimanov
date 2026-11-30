import { type CSSProperties, type PointerEvent, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { Project } from "@/data/portfolio";
import { CodeWindow } from "@/components/work/CodeWindow";
import { cn } from "@/lib/utils";

/**
 * The visual half of a project panel: a framed "figure" on a blueprint grid
 * that tilts in 3D toward the cursor. The artwork itself catches the light —
 * a glint sweeps across the icon now and then, and again on hover.
 */
export function ProjectVisual({ project, number }: { project: Project; number: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const springX = useSpring(px, { stiffness: 120, damping: 18 });
    const springY = useSpring(py, { stiffness: 120, damping: 18 });
    const rotateY = useTransform(springX, [0, 1], [-7, 7]);
    const rotateX = useTransform(springY, [0, 1], [6, -6]);

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (reduceMotion || event.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        px.set((event.clientX - rect.left) / rect.width);
        py.set((event.clientY - rect.top) / rect.height);
    };

    const onPointerLeave = () => {
        px.set(0.5);
        py.set(0.5);
    };

    // Stagger the idle glints so the panels don't all flash in sync.
    const shineDelay = { "--shine-delay": `${(Number(number) - 1) * 1.4}s` } as CSSProperties;

    return (
        <div
            ref={ref}
            onPointerMove={onPointerMove}
            onPointerLeave={onPointerLeave}
            className="group/visual absolute inset-0 overflow-hidden [perspective:1200px]"
            style={shineDelay}
        >
            <div
                aria-hidden="true"
                className="absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_50%_45%,black,transparent_75%)]"
                style={{
                    backgroundImage:
                        "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                }}
            />

            <motion.div
                className="absolute inset-0 grid place-items-center p-10 sm:p-14"
                style={reduceMotion ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
            >
                <Figure project={project} />
            </motion.div>
        </div>
    );
}

function CropMarks() {
    const mark = "absolute size-3 border-fg-3";
    return (
        <span aria-hidden="true">
            <span className={cn(mark, "-top-3 -left-3 border-t border-l")} />
            <span className={cn(mark, "-top-3 -right-3 border-t border-r")} />
            <span className={cn(mark, "-bottom-3 -left-3 border-b border-l")} />
            <span className={cn(mark, "-right-3 -bottom-3 border-r border-b")} />
        </span>
    );
}

function Figure({ project }: { project: Project }) {
    const { visual } = project;

    if (visual.kind === "code") {
        return (
            <div className="relative w-full max-w-2xl [transform:translateZ(40px)]">
                <CodeWindow file={visual.file} code={visual.code} label={visual.alt} />
            </div>
        );
    }

    // The glint is masked by the image itself, so only the icon's own pixels shine.
    const iconMask = `url("${visual.src}")`;
    return (
        <figure className="relative w-[min(52%,22rem)] [transform:translateZ(50px)]">
            <CropMarks />
            <div className="relative drop-shadow-[0_30px_40px_rgb(0_0_0/0.28)]">
                <img
                    src={visual.src}
                    alt={visual.alt}
                    loading="lazy"
                    decoding="async"
                    className="relative w-full rounded-md object-contain"
                />
                <span
                    aria-hidden="true"
                    className="shine rounded-md"
                    style={{ maskImage: iconMask, WebkitMaskImage: iconMask }}
                />
            </div>
        </figure>
    );
}
