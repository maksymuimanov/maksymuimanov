import { useCallback, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { navigation } from "@/data/portfolio";
import { useActiveSection } from "@/hooks/useActiveSection";
import { RollText } from "@/components/ui/RollText";
import { PixelBird } from "@/components/ui/PixelBird";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { CurrentStatus } from "@/components/layout/CurrentStatus";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { cn } from "@/lib/utils";

const SECTION_IDS = navigation.map((item) => item.id);

export function Navbar() {
    const active = useActiveSection(SECTION_IDS);
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = useCallback(() => setMenuOpen(false), []);
    const { scrollY, scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

    useMotionValueEvent(scrollY, "change", (value) => setScrolled(value > 24));

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50">
                <div
                    className={cn(
                        "border-b transition-[background-color,border-color,backdrop-filter] duration-500",
                        scrolled || menuOpen ? "border-line bg-bg/80 backdrop-blur-md" : "border-transparent",
                    )}
                >
                    <nav aria-label="Primary" className="shell flex h-16 items-center justify-between gap-4">
                        <a href="#top" className="group flex items-center gap-3" onClick={closeMenu}>
                            <PixelBird className="size-6 transition-transform duration-500 ease-out-expo group-hover:-rotate-12" />
                            <span className="font-mono text-xs text-fg">
                                <span className="text-accent">~/</span>
                                <RollText text="maksym-uimanov" />
                                <span aria-hidden="true" className="ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 animate-caret bg-phosphor" />
                            </span>
                        </a>

                        <ul className="hidden items-center lg:flex">
                            {navigation.map((item, i) => {
                                const isActive = active === item.id;
                                return (
                                    <li key={item.id}>
                                        <a
                                            href={`#${item.id}`}
                                            aria-current={isActive ? "location" : undefined}
                                            className={cn(
                                                "group eyebrow relative flex items-center px-3 py-2 transition-colors",
                                                isActive ? "text-fg" : "text-fg-2 hover:text-fg",
                                            )}
                                        >
                                            <span className={cn("mr-1.5 tabular-nums", isActive ? "text-accent" : "text-fg-3")}>0{i + 1}</span>
                                            <RollText text={item.label} />
                                            {isActive && (
                                                <motion.span
                                                    layoutId="nav-active"
                                                    className="absolute inset-x-3 -bottom-[13px] h-px bg-accent"
                                                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                                                />
                                            )}
                                        </a>
                                    </li>
                                );
                            })}
                        </ul>

                        <div className="flex items-center gap-2">
                            <div className="hidden sm:block">
                                <CurrentStatus />
                            </div>
                            <div className="sm:hidden">
                                <CurrentStatus compact />
                            </div>
                            <ThemeToggle />
                            <button
                                type="button"
                                className="eyebrow group grid h-9 cursor-pointer place-items-center rounded-full border border-line-strong px-3.5 text-fg lg:hidden"
                                aria-expanded={menuOpen}
                                aria-controls="mobile-menu"
                                onClick={() => setMenuOpen((open) => !open)}
                            >
                                {menuOpen ? "Close" : "Menu"}
                            </button>
                        </div>
                    </nav>
                    <motion.div style={{ scaleX: progress }} className="h-px origin-left bg-accent md:hidden" aria-hidden="true" />
                </div>
            </header>
            <MobileMenu open={menuOpen} onClose={closeMenu} />
        </>
    );
}
