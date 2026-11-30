import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { about, languages } from "@/data/portfolio";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ScrollWords } from "@/components/ui/ScrollWords";
import { FadeIn } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const CEFR = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function About() {
    return (
        <section id="about" aria-labelledby="about-title" className="relative pt-28 md:pt-44">
            <div className="shell">
                <SectionHeader id="about-title" index="02" label="about" />

                <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-9 lg:col-start-4">
                        <ScrollWords
                            text={about.intro}
                            highlight={["Allegro", "Poznań"]}
                            className="font-display text-[clamp(1.6rem,3.1vw,3rem)] leading-[1.12] font-medium tracking-[-0.03em]"
                        />
                    </div>

                    <dl className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:col-span-9 lg:col-start-4 lg:grid-cols-4">
                        {about.facts.map((fact, i) => (
                            <FadeIn key={fact.label} delay={i * 0.06} className="bg-bg p-5">
                                <dt className="font-mono text-xs text-fg-3">
                                    {fact.label.toLowerCase().replace(/\s+/g, "_")}
                                    <span className="text-fg-3/60">:</span>
                                </dt>
                                <dd className="mt-3 text-[0.95rem] leading-snug text-fg">{fact.value}</dd>
                            </FadeIn>
                        ))}
                    </dl>
                </div>

                <ul className="mt-20 grid border-t border-line sm:grid-cols-2 lg:mt-28 lg:grid-cols-4">
                    {about.stats.map((stat, i) => (
                        <li
                            key={stat.label}
                            className={cn(
                                "border-b border-line py-8 sm:px-6 lg:border-b-0",
                                i > 0 && "lg:border-l",
                                i % 2 === 1 && "sm:border-l",
                                "first:sm:pl-0",
                            )}
                        >
                            <p className="font-display text-[clamp(3.5rem,7vw,6.5rem)] leading-none font-semibold tracking-[-0.05em]">
                                <span className="sr-only">
                                    {stat.value}
                                    {stat.suffix}
                                </span>
                                <span aria-hidden="true">
                                    <CountUp value={stat.value} />
                                    <span className="text-accent-text">{stat.suffix}</span>
                                </span>
                            </p>
                            <p className="mt-4 max-w-[16rem] text-sm leading-snug text-fg-2">{stat.label}</p>
                        </li>
                    ))}
                </ul>

                <div className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-12">
                    <p className="eyebrow text-fg-3 lg:col-span-3">Languages (CEFR)</p>
                    <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-9">
                        {languages.map((language, i) => (
                            <FadeIn as="li" key={language.name} delay={i * 0.08} className="flex items-center justify-between gap-6 border-b border-line pb-4">
                                <span className="text-xl font-medium tracking-tight">{language.name}</span>
                                <span className="flex items-center gap-3">
                                    <span className="flex gap-1" aria-hidden="true">
                                        {CEFR.map((level, step) => (
                                            <span
                                                key={level}
                                                className={cn(
                                                    "h-3 w-1.5 rounded-[1px]",
                                                    step <= CEFR.indexOf(language.level) ? "bg-accent" : "bg-line-strong",
                                                )}
                                            />
                                        ))}
                                    </span>
                                    <span className="eyebrow w-6 text-right text-fg">{language.level}</span>
                                </span>
                            </FadeIn>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

/** Counts up once when scrolled into view; writes to the DOM directly to avoid re-renders. */
function CountUp({ value }: { value: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: "-10% 0px" });
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const node = ref.current;
        if (!inView || !node || reduceMotion) return;
        const controls = animate(0, value, {
            duration: 1.8,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (latest) => {
                node.textContent = String(Math.round(latest));
            },
        });
        return () => controls.stop();
    }, [inView, value, reduceMotion]);

    return <span ref={ref}>{reduceMotion ? value : 0}</span>;
}
