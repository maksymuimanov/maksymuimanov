import { type CSSProperties, useId, useState } from "react";
import { motion, type MotionValue, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { SystemDiagram } from "@/components/work/SystemDiagram";
import { CodeWindow } from "@/components/work/CodeWindow";
import { RollText } from "@/components/ui/RollText";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const STACK_QUERY = "(min-width: 1024px) and (min-height: 760px)";

/**
 * One project as a short technical case study. On large screens panels pin and
 * stack: each new one slides over the last while the ones underneath recede.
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
    const dim = useTransform(progress, [index / total, (index + 1) / total], [0, total - index - 1 > 0 ? 0.4 : 0]);
    const number = String(index + 1).padStart(2, "0");
    const titleId = `project-${project.slug}`;
    const repo = project.links[0];

    return (
        <div className="stack-slot" style={{ "--i": index } as CSSProperties}>
            <motion.article
                aria-labelledby={titleId}
                style={stacked ? { scale } : undefined}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10% 0px" }}
                transition={{ duration: 1, ease: EASE_OUT_EXPO }}
                className="stack-panel group/panel relative grid origin-top grid-cols-1 overflow-hidden rounded-md border border-line bg-surface shadow-[0_-30px_80px_-40px_rgb(0_0_0/0.5)] lg:grid-cols-12"
            >
                {/* Case study */}
                <div className="relative z-10 flex min-w-0 flex-col gap-5 p-6 sm:p-8 lg:col-span-5 lg:overflow-y-auto lg:p-10">
                    <div className="flex items-start justify-between gap-4">
                        <div className="eyebrow flex flex-wrap items-center gap-x-4 gap-y-1 text-fg-3">
                            <span className="text-accent tabular-nums">
                                {number}/{String(total).padStart(2, "0")}
                            </span>
                            <span>{project.category}</span>
                            <span>{project.period}</span>
                        </div>
                        <ProjectIcon project={project} index={index} />
                    </div>

                    <div>
                        <h3
                            id={titleId}
                            className="font-display text-[clamp(2.2rem,3.8vw,3.75rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance"
                        >
                            {project.title}
                        </h3>
                        <p className="mt-2 text-lg text-fg-2">{project.tagline}</p>
                    </div>

                    <dl className="grid gap-3 border-y border-line py-4 text-[0.95rem] leading-relaxed">
                        <div className="grid gap-1 sm:grid-cols-[6.5rem_1fr]">
                            <dt className="eyebrow pt-1 text-fg-3">Problem</dt>
                            <dd className="text-fg-2">{project.problem}</dd>
                        </div>
                        <div className="grid gap-1 sm:grid-cols-[6.5rem_1fr]">
                            <dt className="eyebrow pt-1 text-accent">Approach</dt>
                            <dd className="text-fg">{project.approach}</dd>
                        </div>
                    </dl>

                    <ul className="space-y-2">
                        {project.highlights.map((highlight, i) => (
                            <li key={i} className="grid grid-cols-[1.75rem_1fr] text-sm leading-snug text-fg">
                                <span className="font-mono text-[0.7rem] text-fg-3 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                                <span>{highlight}</span>
                            </li>
                        ))}
                    </ul>

                    <ul aria-label="Technology stack" className="flex flex-wrap gap-1.5">
                        {project.stack.map((tech) => (
                            <li key={tech} className="rounded-[3px] border border-line bg-bg px-2 py-1 font-mono text-[0.68rem] text-fg-2">
                                {tech}
                            </li>
                        ))}
                    </ul>

                    <div className="mt-auto space-y-3 pt-2">
                        <a
                            href={repo.href}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate font-mono text-xs text-fg-3 transition-colors hover:text-accent"
                        >
                            {repo.href.replace(/^https?:\/\/(www\.)?/, "")}
                        </a>
                        <div className="flex flex-wrap gap-2">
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
                                    <ArrowUpRight
                                        className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        aria-hidden
                                    />
                                    <span className="sr-only"> for {project.title} (opens in a new tab)</span>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <ProjectStage project={project} />

                {/* Panels underneath darken slightly as the next one covers them. */}
                {stacked && (
                    <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-bg" />
                )}
            </motion.article>
        </div>
    );
}

/** Icon with the periodic glint, masked to the icon's own pixels. */
function ProjectIcon({ project, index }: { project: Project; index: number }) {
    if (!project.icon) {
        return (
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-md border border-line bg-forest font-mono text-lg text-accent">
                @
            </span>
        );
    }
    const mask = `url("${project.icon.src}")`;
    return (
        <span
            className="group/icon relative size-14 shrink-0 drop-shadow-[0_10px_16px_rgb(0_0_0/0.35)]"
            style={{ "--shine-delay": `${index * 1.4}s` } as CSSProperties}
        >
            <img src={project.icon.src} alt={project.icon.alt} loading="lazy" decoding="async" className="size-full rounded-md object-contain" />
            <span aria-hidden="true" className="shine rounded-md" style={{ maskImage: mask, WebkitMaskImage: mask }} />
        </span>
    );
}

/** The engineering side of the panel: an IDE-like stage with the architecture diagram and, if present, real code. */
function ProjectStage({ project }: { project: Project }) {
    const [tab, setTab] = useState<"diagram" | "code">("diagram");
    const uid = useId();
    const tabs = [
        { id: "diagram" as const, label: "architecture" },
        ...(project.code ? [{ id: "code" as const, label: project.code.file }] : []),
    ];

    return (
        <div className="relative order-first flex min-h-[26rem] min-w-0 flex-col border-b border-line bg-bg-2 lg:order-none lg:col-span-7 lg:min-h-0 lg:border-b-0 lg:border-l">
            <div role="tablist" aria-label={`${project.title} views`} className="flex items-center border-b border-line">
                {tabs.map((item) => {
                    const selected = tab === item.id;
                    return (
                        <button
                            key={item.id}
                            type="button"
                            role="tab"
                            id={`${uid}-tab-${item.id}`}
                            aria-selected={selected}
                            aria-controls={`${uid}-panel`}
                            onClick={() => setTab(item.id)}
                            className={cn(
                                "relative cursor-pointer border-r border-line px-4 py-2.5 font-mono text-[0.72rem] transition-colors",
                                selected ? "bg-surface text-fg" : "text-fg-3 hover:text-fg",
                            )}
                        >
                            {selected && <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-accent" />}
                            {item.label}
                        </button>
                    );
                })}
                <span className={cn("eyebrow ml-auto hidden items-center gap-2 px-4 text-fg-3", tab === "diagram" && "sm:flex")}>
                    <span aria-hidden="true" className="inline-block h-[3px] w-3 rounded-full bg-phosphor" /> data flow
                </span>
            </div>

            <div
                role="tabpanel"
                id={`${uid}-panel`}
                aria-labelledby={`${uid}-tab-${tab}`}
                className="relative flex-1 overflow-x-auto bg-[radial-gradient(var(--line-strong)_1px,transparent_1px)] bg-[size:18px_18px]"
            >
                <div className="grid h-full min-w-[34rem] place-items-center p-6 sm:p-8">
                    {tab === "diagram" || !project.code ? (
                        <div className="w-full max-w-[40rem]">
                            <SystemDiagram diagram={project.diagram} title={project.title} />
                        </div>
                    ) : (
                        <div className="w-full max-w-2xl">
                            <CodeWindow file={project.code.file} code={project.code.code} label={project.code.alt} />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line px-5 py-4 sm:px-6">
                {project.metric ? (
                    <p className="flex items-baseline gap-3">
                        <span className="font-display text-3xl leading-none font-semibold tracking-[-0.04em] text-fg">{project.metric.value}</span>
                        <span className="eyebrow text-fg-3">{project.metric.label}</span>
                    </p>
                ) : (
                    <span />
                )}
                <p className="max-w-sm text-right text-sm leading-snug text-fg-3">{project.diagram.caption}</p>
            </div>
        </div>
    );
}
