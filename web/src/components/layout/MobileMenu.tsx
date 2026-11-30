import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { navigation, profile, socials } from "@/data/portfolio";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
    const firstLinkRef = useRef<HTMLAnchorElement>(null);

    useEffect(() => {
        if (!open) return;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        firstLinkRef.current?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [open, onClose]);

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    id="mobile-menu"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Site menu"
                    className="fixed inset-0 z-40 flex flex-col bg-bg pt-16 lg:hidden"
                    initial={{ clipPath: "inset(0 0 100% 0)" }}
                    animate={{ clipPath: "inset(0 0 0% 0)" }}
                    exit={{ clipPath: "inset(0 0 100% 0)" }}
                    transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
                >
                    <nav aria-label="Mobile" className="shell flex flex-1 flex-col justify-center">
                        <ul className="space-y-1">
                            {navigation.map((item, i) => (
                                <li key={item.id} className="overflow-hidden">
                                    <motion.a
                                        ref={i === 0 ? firstLinkRef : undefined}
                                        href={`#${item.id}`}
                                        onClick={onClose}
                                        className="block py-1 font-display text-[clamp(2.75rem,12vw,5rem)] leading-none font-semibold tracking-[-0.04em] text-fg"
                                        initial={{ y: "100%" }}
                                        animate={{ y: "0%" }}
                                        transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.25 + i * 0.06 }}
                                    >
                                        {item.label}
                                    </motion.a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                    <motion.div
                        className="shell flex flex-wrap gap-x-6 gap-y-2 border-t border-line py-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                    >
                        <a href={`mailto:${profile.email}`} className="eyebrow text-fg">
                            {profile.email}
                        </a>
                        {socials.map((social) => (
                            <a key={social.label} href={social.href} target="_blank" rel="noreferrer" className="eyebrow text-fg-2">
                                {social.label} ↗
                            </a>
                        ))}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
