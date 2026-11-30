import type { ReactNode } from "react";
import { RevealLines } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/**
 * Section header: a small label on the left, an oversized display title on the
 * right. Without a title, the label itself is the heading.
 */
export function SectionHeader({
    label,
    title,
    aside,
    id,
    className,
}: {
    label: string;
    title?: ReactNode[];
    aside?: ReactNode;
    id?: string;
    className?: string;
}) {
    if (!title) {
        return (
            <header className={cn("border-t border-line pt-5", className)}>
                <h2 id={id} className="eyebrow text-fg-3">
                    {label}
                </h2>
            </header>
        );
    }

    return (
        <header className={cn("grid gap-6 border-t border-line pt-5 lg:grid-cols-12 lg:gap-8", className)}>
            <p className="eyebrow text-fg-3 lg:col-span-3">{label}</p>
            <div className="lg:col-span-9">
                <h2
                    id={id}
                    className="font-display text-[clamp(3rem,9vw,9rem)] leading-[0.84] font-semibold tracking-[-0.042em] [font-stretch:82%]"
                >
                    <RevealLines lines={title} />
                </h2>
                {aside && <div className="mt-8 max-w-xl text-base leading-relaxed text-fg-2 md:text-lg">{aside}</div>}
            </div>
        </header>
    );
}

/** Serif italic accent, used sparingly inside display headlines. */
export function Accent({ children }: { children: ReactNode }) {
    return <span className="font-serif font-normal tracking-[-0.02em] text-accent-text italic [font-stretch:100%]">{children}</span>;
}
