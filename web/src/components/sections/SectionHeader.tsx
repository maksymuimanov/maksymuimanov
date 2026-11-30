import { type ReactNode, useEffect, useRef } from "react";
import { RevealLines } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/**
 * Section header: an identifier row ("02 / about" plus the section's live
 * offset on the page in hex, like a memory address) above an oversized title.
 * Without a title, the identifier row is the heading.
 */
export function SectionHeader({
    index,
    label,
    title,
    aside,
    id,
    labelIsHeading = true,
    className,
}: {
    index: string;
    label: string;
    title?: ReactNode[];
    aside?: ReactNode;
    id?: string;
    labelIsHeading?: boolean;
    className?: string;
}) {
    const offsetRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const node = offsetRef.current;
        const section = node?.closest("section");
        if (!node || !section) return;
        const update = () => {
            const top = Math.round(section.getBoundingClientRect().top + window.scrollY);
            node.textContent = `0x${top.toString(16).toUpperCase().padStart(5, "0")}`;
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(document.body);
        return () => observer.disconnect();
    }, []);

    const Label = !title && labelIsHeading ? "h2" : "p";

    return (
        <header className={cn("border-t border-line pt-4", className)}>
            <div className="eyebrow flex items-center justify-between gap-4 text-fg-3">
                <Label id={!title ? id : undefined}>
                    <span className="text-accent tabular-nums">{index}</span> / {label}
                </Label>
                <span ref={offsetRef} title="Where this section starts on the page" className="tabular-nums opacity-70">
                    0x00000
                </span>
            </div>
            {title && (
                <div className="mt-8 grid lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-9 lg:col-start-4">
                        <h2
                            id={id}
                            className="font-display text-[clamp(2.75rem,8vw,8rem)] leading-[0.88] font-semibold tracking-[-0.05em]"
                        >
                            <RevealLines lines={title} />
                        </h2>
                        {aside && <div className="mt-8 max-w-xl text-base leading-relaxed text-fg-2 md:text-lg">{aside}</div>}
                    </div>
                </div>
            )}
        </header>
    );
}

/** Accent colour inside display headlines, used sparingly. */
export function Accent({ children }: { children: ReactNode }) {
    return <span className="text-accent">{children}</span>;
}
