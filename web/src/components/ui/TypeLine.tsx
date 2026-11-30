import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * A single terminal-style line that types itself out, ending in a blinking
 * block caret. Used for one prompt only, so it stays a detail, not a theme.
 */
export function TypeLine({
    text,
    prompt = "$",
    delay = 0,
    speed = 70,
    className,
}: {
    text: string;
    prompt?: string;
    delay?: number;
    speed?: number;
    className?: string;
}) {
    const reduceMotion = useReducedMotion();
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (reduceMotion) return;
        let interval = 0;
        const timeout = window.setTimeout(() => {
            interval = window.setInterval(() => {
                setCount((value) => {
                    if (value + 1 >= text.length) window.clearInterval(interval);
                    return Math.min(value + 1, text.length);
                });
            }, speed);
        }, delay * 1000);
        return () => {
            window.clearTimeout(timeout);
            window.clearInterval(interval);
        };
    }, [text, delay, speed, reduceMotion]);

    const shown = reduceMotion ? text : text.slice(0, count);

    return (
        <p className={cn("font-mono", className)}>
            <span className="sr-only">
                {prompt} {text}
            </span>
            <span aria-hidden="true">
                <span className="text-accent">{prompt}</span> {shown}
                <span className="ml-0.5 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] animate-caret bg-phosphor" />
            </span>
        </p>
    );
}
