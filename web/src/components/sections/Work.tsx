import { useRef } from "react";
import { useScroll } from "motion/react";
import { projects } from "@/data/portfolio";
import { SectionHeader } from "@/components/sections/SectionHeader";
import { ProjectPanel } from "@/components/work/ProjectPanel";

export function Work() {
    const stackRef = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

    return (
        <section id="work" aria-labelledby="work-title" className="relative pt-28 md:pt-40">
            <div className="shell">
                <SectionHeader
                    id="work-title"
                    index="01"
                    label="work"
                    title={[
                        "Open-source",
                        <>
                            projects
                            <sup className="ml-2 align-super font-mono text-[0.14em] font-normal tracking-normal text-fg-3">
                                ({String(projects.length).padStart(2, "0")})
                            </sup>
                        </>,
                    ]}
                    aside="Two Spring Boot libraries on Maven Central and two Minecraft projects with more than 31 million downloads combined."
                />
            </div>
            <div ref={stackRef} className="shell relative mt-16 flex flex-col gap-6 md:mt-24">
                {projects.map((project, i) => (
                    <ProjectPanel key={project.slug} project={project} index={i} total={projects.length} progress={scrollYProgress} />
                ))}
            </div>
        </section>
    );
}
