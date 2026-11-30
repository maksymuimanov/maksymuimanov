import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/**
 * Masked line reveal: each line slides up from behind its own clipping box.
 * Used for headlines — the primary motion of every section.
 */
export function RevealLines({
    lines,
    className,
    lineClassName,
    delay = 0,
    stagger = 0.08,
    immediate = false,
}: {
    lines: ReactNode[];
    className?: string;
    lineClassName?: string;
    delay?: number;
    stagger?: number;
    /** Animate on mount instead of when scrolled into view. */
    immediate?: boolean;
}) {
    const trigger = immediate ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true, margin: "-8% 0px" } };

    return (
        <motion.span className={cn("block", className)} initial="hidden" {...trigger}>
            {lines.map((line, i) => (
                <span key={i} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
                    <motion.span
                        className={cn("block", lineClassName)}
                        variants={{ hidden: { y: "105%" }, shown: { y: "0%" } }}
                        transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: delay + i * stagger }}
                    >
                        {line}
                    </motion.span>
                </span>
            ))}
        </motion.span>
    );
}

/** Secondary motion: a soft rise + fade for supporting content. */
export function FadeIn({
    children,
    className,
    delay = 0,
    y = 18,
    as = "div",
}: {
    children: ReactNode;
    className?: string;
    delay?: number;
    y?: number;
    as?: "div" | "li" | "p" | "span";
}) {
    const Component = motion[as];
    return (
        <Component
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-6% 0px" }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO, delay }}
        >
            {children}
        </Component>
    );
}
