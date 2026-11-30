import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/**
 * Per-character "roll" on hover (adapted from the Text Roll pattern by
 * motion-primitives on 21st.dev). Pure CSS: the closest `.group` ancestor
 * drives it, so the whole link/button is the hover target.
 */
export function RollText({ text, className }: { text: string; className?: string }) {
    return (
        <span className={cn("roll", className)}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true" className="roll-track">
                {Array.from(text).map((char, i) => (
                    <span key={i} className="roll-char" style={{ "--i": i } as CSSProperties}>
                        <span>{char === " " ? " " : char}</span>
                        <span>{char === " " ? " " : char}</span>
                    </span>
                ))}
            </span>
        </span>
    );
}
