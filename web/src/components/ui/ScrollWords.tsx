import { useRef } from "react";
import { motion, type MotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Paragraph whose words light up as it is scrolled through (adapted from the
 * Text Reveal pattern on 21st.dev). The full text is always in the DOM and
 * readable by assistive tech; only the opacity is scroll-driven.
 */
export function ScrollWords({ text, className, highlight = [] }: { text: string; className?: string; highlight?: string[] }) {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
    const reduceMotion = useReducedMotion();
    const words = text.split(" ");

    if (reduceMotion) return <p ref={ref} className={className}>{text}</p>;

    return (
        <p ref={ref} className={cn("flex flex-wrap", className)}>
            {words.map((word, i) => (
                <Word
                    key={i}
                    progress={scrollYProgress}
                    range={[i / words.length, (i + 1) / words.length]}
                    accent={highlight.includes(word.replace(/[^\p{L}\p{N}-]/gu, ""))}
                >
                    {word}
                </Word>
            ))}
        </p>
    );
}

function Word({
    children,
    progress,
    range,
    accent,
}: {
    children: string;
    progress: MotionValue<number>;
    range: [number, number];
    accent: boolean;
}) {
    const opacity = useTransform(progress, range, [0.14, 1]);
    return (
        <span className="relative mr-[0.25em]">
            <motion.span style={{ opacity }} className={cn(accent && "font-serif text-accent-text italic")}>
                {children}
            </motion.span>
        </span>
    );
}
