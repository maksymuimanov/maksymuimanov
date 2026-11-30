import { useId, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { certificates, type Experience as ExperienceItem, experience } from "@/data/portfolio";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { EASE_OUT_EXPO, FadeIn } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

export function Experience() {
    const [open, setOpen] = useState<number | null>(() => experience.findIndex((item) => item.points.length > 0));

    return (
        <section id="experience" aria-labelledby="experience-title" className="relative pt-28 md:pt-44">
            <div className="shell">
                <SectionHeader id="experience-title" index="03" label="experience" title={["Where I've", "worked"]} />

                <ol className="relative mt-16 border-t border-line pl-7 before:absolute before:top-0 before:bottom-0 before:left-[5px] before:w-px before:bg-line-strong md:mt-24 md:pl-10">
                    {experience.map((item, i) => (
                        <FadeIn as="li" key={item.role} delay={i * 0.05} className="relative border-b border-line">
                            <Row item={item} isOpen={open === i} onToggle={() => setOpen(open === i ? null : i)} />
                        </FadeIn>
                    ))}
                </ol>

                <div className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-12">
                    <p className="eyebrow text-fg-3 lg:col-span-3">Certificates</p>
                    <ol className="grid gap-x-10 sm:grid-cols-2 lg:col-span-9">
                        {certificates.map((certificate, i) => (
                            <FadeIn
                                as="li"
                                key={certificate}
                                delay={i * 0.04}
                                className="grid grid-cols-[2.5rem_1fr] items-baseline border-b border-line py-4 text-[0.95rem] leading-snug"
                            >
                                <span className="eyebrow text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                                <span>{certificate}</span>
                            </FadeIn>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}

function Row({ item, isOpen, onToggle }: { item: ExperienceItem; isOpen: boolean; onToggle: () => void }) {
    const panelId = useId();
    const current = item.period.endsWith("now");

    const rowClass =
        "group relative grid w-full grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-6 text-left md:py-8 lg:grid-cols-12";
    const columns = (
        <>
            {/* Commit-graph node: phosphor and pulsing for roles that are still running. */}
            <span
                aria-hidden="true"
                className={cn(
                    "absolute top-[2.15rem] -left-7 size-[11px] rounded-full border-2 transition-transform duration-300 group-hover:scale-125 md:top-[2.65rem] md:-left-10",
                    current ? "animate-pulse-dot border-phosphor bg-phosphor" : "border-line-strong bg-bg group-hover:border-accent",
                )}
            />
            <span className="eyebrow col-span-2 text-fg-3 tabular-nums lg:col-span-3">{item.period}</span>
            <span className="col-span-1 font-display text-[clamp(1.6rem,3.4vw,3rem)] leading-[0.95] font-semibold tracking-[-0.04em] transition-transform duration-500 ease-out-expo group-hover:translate-x-2 lg:col-span-5">
                {item.role}
            </span>
            <span className="col-span-2 row-start-3 text-sm text-fg-2 lg:col-span-3 lg:row-start-auto">
                <span className="block text-fg">{item.org}</span>
                {item.context}
            </span>
        </>
    );

    // A row without details (e.g. a current role) is plain, with a "Current" marker instead of a toggle.
    if (item.points.length === 0 && !item.stack) {
        return (
            <h3 className={rowClass}>
                {columns}
                <span className="eyebrow col-start-2 row-start-2 text-accent lg:col-span-1 lg:col-start-12 lg:row-start-auto lg:justify-self-end">
                    running
                </span>
            </h3>
        );
    }

    return (
        <>
            <h3>
                <button
                    type="button"
                    onClick={onToggle}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className={cn(rowClass, "cursor-pointer")}
                >
                    {columns}
                    <span
                        aria-hidden="true"
                        className={cn(
                            "relative col-start-2 row-start-2 grid size-10 place-items-center rounded-full border border-line-strong transition-colors duration-300 lg:col-span-1 lg:col-start-12 lg:row-start-auto lg:justify-self-end",
                            isOpen ? "border-accent bg-accent text-on-accent" : "group-hover:border-fg",
                        )}
                    >
                        <span className="absolute h-px w-3.5 bg-current" />
                        <span
                            className={cn(
                                "absolute h-3.5 w-px bg-current transition-transform duration-300",
                                isOpen && "scale-y-0",
                            )}
                        />
                    </span>
                </button>
            </h3>
            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        id={panelId}
                        key="panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                    >
                        <div className="grid gap-6 pb-10 lg:grid-cols-12">
                            <ul className="space-y-3 lg:col-span-6 lg:col-start-4">
                                {item.points.map((point, i) => (
                                    <li key={i} className="grid grid-cols-[1.25rem_1fr] text-[0.95rem] leading-relaxed text-fg-2">
                                        <span aria-hidden="true" className="text-accent-text">→</span>
                                        <span>{point}</span>
                                    </li>
                                ))}
                            </ul>
                            {item.stack && (
                                <ul aria-label="Technologies" className="flex flex-wrap content-start gap-1.5 lg:col-span-3">
                                    {item.stack.map((tech) => (
                                        <li key={tech} className="rounded-[3px] border border-line px-2 py-1 font-mono text-[0.68rem] text-fg-2">
                                            {tech}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
