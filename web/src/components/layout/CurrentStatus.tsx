import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DraggableBird } from "@/components/ui/PixelBird";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { profile } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/** A live "status light" — the pulsing dot reused wherever the current position is shown. */
export function StatusDot({ className }: { className?: string }) {
    return (
        <span className={cn("relative inline-flex size-2 shrink-0", className)} aria-hidden="true">
            <span className="absolute inset-0 animate-pulse-dot rounded-full bg-phosphor" />
            <span className="relative size-2 rounded-full bg-phosphor" />
        </span>
    );
}

/** Nav pill → popover with the draggable bird, the current position and quick contact actions. */
export function CurrentStatus({ compact = false }: { compact?: boolean }) {
    const { title, company, since } = profile.current;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className="eyebrow group inline-flex h-9 cursor-pointer items-center gap-2.5 rounded-full border border-line-strong px-3.5 text-fg transition-colors hover:border-fg data-[state=open]:border-fg"
                    aria-label={`Current position: ${title} at ${company}`}
                >
                    <StatusDot />
                    {!compact && <span>Now at {company}</span>}
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                sideOffset={10}
                className="w-80 rounded-lg border-line-strong bg-surface p-0 text-fg shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]"
            >
                <div className="relative grid h-36 place-items-center overflow-hidden rounded-t-lg border-b border-line bg-bg-2">
                    <div
                        className="absolute inset-0 opacity-60"
                        style={{
                            backgroundImage:
                                "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                            backgroundSize: "16px 16px",
                        }}
                        aria-hidden="true"
                    />
                    <span className="eyebrow absolute top-3 left-3 text-fg-3">\(•◡•)/</span>
                    <span className="eyebrow absolute right-3 bottom-3 text-fg-3">drag me</span>
                    <DraggableBird className="relative size-20" />
                </div>
                <div className="space-y-4 p-5">
                    <p className="eyebrow text-fg-3">Currently</p>
                    <p className="text-lg leading-snug font-medium tracking-tight">
                        {title} at {company}
                        <span className="block text-sm font-normal tracking-normal text-fg-3">since {since}</span>
                    </p>
                    <p className="text-sm leading-relaxed text-fg-2">{profile.statusNote}</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <a
                            href={`mailto:${profile.email}`}
                            className="eyebrow inline-flex items-center rounded-full bg-accent px-4 py-2.5 text-on-accent transition-opacity hover:opacity-85"
                        >
                            Say hello ↗
                        </a>
                        <CopyEmailButton email={profile.email} />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
