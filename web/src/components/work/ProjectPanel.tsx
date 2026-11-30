import type { CSSProperties } from "react";
import { motion, type MotionValue, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ProjectVisual } from "@/components/work/ProjectVisual";
import { RollText } from "@/components/ui/RollText";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";

const STACK_QUERY = "(min-width: 1024px) and (min-height: 760px)";

/**
 * One project "exhibit". On large screens panels pin and stack: each new one
 * slides over the last while the ones underneath recede (scale down slightly).
 */
export function ProjectPanel({
    project,
    index,
    total,
    progress,
}: {
    project: Project;
    index: number;
    total: number;
    progress: MotionValue<number>;
}) {
    const stacked = useMediaQuery(STACK_QUERY);
    const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - index - 1) * 0.035]);
    const dim = useTransform(progress, [index / total, (index + 1) / total], [0, total - index - 1 > 0 ? 0.35 : 0]);
    const number = String(index + 1).padStart(2, "0");
    const titleId = `project-${project.slug}`;

    return (
        <div className="stack-slot" style={{ "--i": index } as CSSProperties}>
            <motion.article
                aria-labelledby={titleId}
                style={stacked ? { scale } : undefined}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 1, ease: EASE_OUT_EXPO }}
                className="stack-panel relative grid origin-top overflow-hidden rounded-md border border-line bg-surface shadow-[0_-30px_80px_-40px_rgb(0_0_0/0.35)] lg:grid-cols-12"
            >
                {/* Content */}
                <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-8 lg:col-span-5 lg:overflow-y-auto lg:p-10 xl:p-12">
                    <div className="eyebrow flex flex-wrap items-center gap-x-5 gap-y-1 text-fg-3">
                        <span className="text-accent-text tabular-nums">
                            {number}/{String(total).padStart(2, "0")}
                        </span>
                        <span>{project.category}</span>
                        <span>{project.period}</span>
                    </div>

                    <div>
                        <h3
                            id={titleId}
                            className="font-display text-[clamp(2.4rem,4.4vw,4.5rem)] leading-[0.9] font-semibold tracking-[-0.045em] text-balance [font-stretch:85%]"
                        >
                            {project.title}
                        </h3>
                        <p className="mt-3 font-serif text-xl leading-snug text-fg-2 italic md:text-2xl">{project.tagline}</p>
                    </div>

                    <p className="text-[0.95rem] leading-relaxed text-fg-2">{project.description}</p>

                    <ul className="space-y-2.5 border-t border-line pt-5">
                        {project.highlights.map((highlight, i) => (
                            <li key={i} className="grid grid-cols-[1.75rem_1fr] text-sm leading-snug text-fg">
                                <span className="eyebrow pt-0.5 text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                                <span>{highlight}</span>
                            </li>
                        ))}
                    </ul>

                    <ul aria-label="Technology stack" className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                            <li key={tech} className="rounded-[3px] border border-line px-2 py-1 font-mono text-[0.68rem] text-fg-2">
                                {tech}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                        {project.links.map((link, i) => (
                            <a
                                key={link.href}
                                href={link.href}
                                target="_blank"
                                rel="noreferrer"
                                className={
                                    i === 0
                                        ? "group eyebrow inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-bg transition-colors hover:bg-accent hover:text-on-accent"
                                        : "group eyebrow inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-fg transition-colors hover:border-fg"
                                }
                            >
                                <RollText text={link.label} />
                                <ArrowUpRight className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                                <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                            </a>
                        ))}
                    </div>
                </div>

                {/* Visual stage */}
                <div className="relative order-first min-h-72 border-b border-line bg-bg-2 sm:min-h-96 lg:order-none lg:col-span-7 lg:min-h-0 lg:border-b-0 lg:border-l">
                    <ProjectVisual project={project} number={number} />
                    {project.metric && (
                        <div className="pointer-events-none absolute bottom-5 left-5 z-10 sm:bottom-7 sm:left-7">
                            <p className="font-display text-[clamp(2.25rem,4vw,3.75rem)] leading-none font-semibold tracking-[-0.04em] text-fg">
                                {project.metric.value}
                            </p>
                            <p className="eyebrow mt-1.5 text-fg-3">{project.metric.label}</p>
                        </div>
                    )}
                </div>

                {/* Panels underneath darken slightly as the next one covers them. */}
                {stacked && (
                    <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-bg" />
                )}
            </motion.article>
        </div>
    );
}
