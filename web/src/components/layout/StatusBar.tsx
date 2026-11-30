import { useRef } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import { navigation, profile } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { useLocalTime } from "@/hooks/useLocalTime";
import { useTheme } from "@/theme/useTheme";

const SECTION_IDS = navigation.map((item) => item.id);

const toHex = (text: string) =>
    Array.from(text)
        .map((char) => char.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0"))
        .join(" ");

/**
 * An editor-style status bar pinned to the bottom of the viewport (md and up).
 * Everything in it is live: the current section (also spelled out in ASCII
 * hex), scroll position, theme and local time in Poznań.
 */
export function StatusBar() {
    const active = useActiveSection(SECTION_IDS) ?? "index";
    const time = useLocalTime(profile.timeZone);
    const { theme } = useTheme();
    const { scrollYProgress } = useScroll();
    const percentRef = useRef<HTMLSpanElement>(null);

    useMotionValueEvent(scrollYProgress, "change", (value) => {
        if (percentRef.current) percentRef.current.textContent = `${Math.round(value * 100)}%`;
    });

    return (
        <div
            aria-hidden="true"
            className="fixed inset-x-0 bottom-0 z-40 hidden h-7 items-center border-t border-line bg-bg/85 font-mono text-[0.68rem] text-fg-3 backdrop-blur-md md:flex"
        >
            <div className="shell flex items-center gap-5">
                <span className="flex items-center gap-2 text-fg-2">
                    <span className="size-1.5 animate-pulse-dot rounded-full bg-phosphor" />
                    ready
                </span>
                <span>
                    ~/maksym-uimanov/<span className="text-fg">{active}</span>
                </span>
                <span key={active} title={`"${active}" in ASCII`} className="hidden animate-in opacity-70 duration-700 fade-in lg:inline">
                    {toHex(active)}
                </span>
                <span ref={percentRef} className="ml-auto w-9 text-right tabular-nums">
                    0%
                </span>
                <span>utf-8</span>
                <span>{theme}</span>
                <span className="text-fg-2 tabular-nums">
                    {profile.location.split(",")[0]} {time}
                </span>
            </div>
        </div>
    );
}
