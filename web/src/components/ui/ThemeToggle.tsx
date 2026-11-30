import { useId } from "react";
import { motion } from "motion/react";
import { useTheme } from "@/theme/useTheme";
import { cn } from "@/lib/utils";

/**
 * Sun ⇄ moon morph. The new palette is revealed by a circle growing from this
 * button (View Transitions API; falls back to an instant switch).
 */
export function ThemeToggle({ className }: { className?: string }) {
    const { theme, toggleTheme } = useTheme();
    const isDark = theme === "dark";
    const maskId = `theme-mask-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;

    return (
        <button
            type="button"
            onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            title={isDark ? "Paper (light)" : "Night shift (dark)"}
            className={cn(
                "group relative grid size-9 cursor-pointer place-items-center rounded-full border border-line-strong text-fg transition-colors hover:border-fg",
                className,
            )}
        >
            <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                <mask id={maskId}>
                    <rect width="24" height="24" fill="white" />
                    <motion.circle
                        r="9"
                        fill="black"
                        initial={false}
                        animate={isDark ? { cx: 17, cy: 7 } : { cx: 30, cy: -6 }}
                        transition={{ type: "spring", stiffness: 180, damping: 20 }}
                    />
                </mask>
                <motion.circle
                    cx="12"
                    cy="12"
                    fill="currentColor"
                    stroke="none"
                    mask={`url(#${maskId})`}
                    initial={false}
                    animate={{ r: isDark ? 8 : 4.5 }}
                    transition={{ type: "spring", stiffness: 180, damping: 18 }}
                />
                <motion.g
                    initial={false}
                    animate={{ opacity: isDark ? 0 : 1, rotate: isDark ? -45 : 0, scale: isDark ? 0.5 : 1 }}
                    transition={{ duration: 0.4 }}
                    style={{ originX: "12px", originY: "12px" }}
                >
                    {Array.from({ length: 8 }, (_, i) => {
                        const angle = (i * Math.PI) / 4;
                        return (
                            <line
                                key={i}
                                x1={12 + Math.cos(angle) * 7.5}
                                y1={12 + Math.sin(angle) * 7.5}
                                x2={12 + Math.cos(angle) * 10}
                                y2={12 + Math.sin(angle) * 10}
                                strokeLinecap="round"
                            />
                        );
                    })}
                </motion.g>
            </svg>
        </button>
    );
}
