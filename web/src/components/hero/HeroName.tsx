import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";

/**
 * The oversized two-line name. Characters rise out of their line masks with a
 * stagger on load — the page's single most prominent motion moment. Size is
 * bound by both width and height so it always fits the first viewport.
 */
export function HeroName({ first, last }: { first: string; last: string }) {
    return (
        <div
            aria-hidden="true"
            className="font-display text-[clamp(4rem,21vw,10rem)] leading-[0.8] font-semibold tracking-[-0.04em] select-none [font-stretch:80%] lg:text-[min(15vw,23svh)]"
        >
            <Line text={first} delay={0.15} />
            <Line text={last} delay={0.3} className="pl-[0.42em]" />
        </div>
    );
}

function Line({ text, delay, className }: { text: string; delay: number; className?: string }) {
    return (
        <span className={`block overflow-hidden -mb-[0.1em] pt-[0.06em] pb-[0.14em] ${className ?? ""}`}>
            {Array.from(text).map((char, i) => (
                <motion.span
                    key={i}
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: delay + i * 0.045 }}
                >
                    {char}
                </motion.span>
            ))}
        </span>
    );
}
