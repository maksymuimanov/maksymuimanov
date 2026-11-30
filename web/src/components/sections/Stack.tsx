import { skills } from "@/data/portfolio";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { TechMarquee } from "@/components/sections/TechMarquee";
import { FadeIn } from "@/components/ui/Reveal";

export function Stack() {
    return (
        <section id="stack" aria-labelledby="stack-title" className="relative pt-28 md:pt-44">
            <div className="shell">
                <SectionHeader id="stack-title" index="04" label="stack" title={["What I", "work with"]} />
            </div>

            <div className="mt-16 md:mt-24">
                <TechMarquee />
            </div>

            <div className="shell">
                <dl className="mt-4">
                    {skills.map((group, i) => (
                        <FadeIn
                            key={group.group}
                            delay={i * 0.03}
                            className="group/row grid gap-3 border-b border-line py-6 transition-colors hover:bg-bg-2/60 lg:grid-cols-12 lg:gap-8"
                        >
                            <dt className="eyebrow flex items-baseline justify-between text-fg-3 lg:col-span-3 lg:block">
                                <span className="transition-colors group-hover/row:text-accent-text">{group.group}</span>
                                <span className="tabular-nums lg:ml-3">({String(group.items.length).padStart(2, "0")})</span>
                            </dt>
                            <dd className="lg:col-span-9">
                                <ul className="flex flex-wrap gap-x-1 gap-y-1 font-display text-[clamp(1.25rem,2.2vw,2rem)] leading-tight font-medium tracking-[-0.03em]">
                                    {group.items.map((item, j) => (
                                        <li key={item} className="text-fg transition-colors hover:text-accent-text">
                                            {item}
                                            {j < group.items.length - 1 && (
                                                <span aria-hidden="true" className="ml-1 text-fg-3/50">
                                                    /
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </dd>
                        </FadeIn>
                    ))}
                </dl>
            </div>
        </section>
    );
}
