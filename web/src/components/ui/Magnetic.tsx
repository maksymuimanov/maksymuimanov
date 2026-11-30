import { type PointerEvent, type ReactNode, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Pulls its child toward the cursor while hovered and springs back on leave.
 * Only reacts to a mouse, so touch scrolling is never hijacked.
 */
export function Magnetic({ children, strength = 0.35, className }: { children: ReactNode; strength?: number; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const springX = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
    const springY = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });

    const onPointerMove = (event: PointerEvent) => {
        if (reduceMotion || event.pointerType !== "mouse" || !ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
        y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
    };

    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.div
            ref={ref}
            className={cn("inline-block", className)}
            style={{ x: springX, y: springY }}
            onPointerMove={onPointerMove}
            onPointerLeave={reset}
        >
            {children}
        </motion.div>
    );
}
