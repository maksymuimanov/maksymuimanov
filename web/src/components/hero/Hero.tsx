import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { hero, profile, socials } from "@/data/portfolio";
import { useLocalTime } from "@/hooks/useLocalTime";
import { HeroVisual } from "@/components/hero/HeroVisual";
import { HeroName } from "@/components/hero/HeroName";
import { DotField } from "@/components/hero/DotField";
import { TypeLine } from "@/components/ui/TypeLine";
import { Accent } from "@/components/sections/SectionHeader";
import { EASE_OUT_EXPO, RevealLines } from "@/components/ui/Reveal";
import { Magnetic } from "@/components/ui/Magnetic";
import { RollText } from "@/components/ui/RollText";

const fadeUp = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 1, ease: EASE_OUT_EXPO, delay },
});

export function Hero() {
    const ref = useRef<HTMLElement>(null);
    const time = useLocalTime(profile.timeZone);
    const github = socials.find((social) => social.label === "GitHub");
    const { title, company } = profile.current;
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

    // Scroll choreography: the sculpture dissolves, the copy drifts up and fades, the name lags (parallax).
    const scatter = useTransform(scrollYProgress, [0.05, 0.85], [0, 1]);
    const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
    const copyOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
    const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);

    return (
        <section ref={ref} id="top" aria-label="Introduction" className="relative isolate overflow-hidden pt-16">
            <DotField className="-z-10" />
            <div className="shell relative flex min-h-[calc(100svh-4rem)] flex-col md:min-h-[calc(100svh-5.75rem)]">
                <motion.div
                    {...fadeUp(0.2)}
                    className="eyebrow relative z-10 flex justify-between gap-4 border-b border-line py-4 text-fg-3"
                >
                    <span>
                        <span className="text-accent">00</span> / index
                        <span className="ml-4 hidden text-fg-3/70 sm:inline">portfolio@{new Date().getFullYear()}</span>
                    </span>
                    <span>
                        {profile.location.split(",")[0]}, PL{" "}
                        <span className="text-fg tabular-nums" aria-label={`Local time ${time}`}>
                            {time}
                        </span>
                    </span>
                </motion.div>

                <h1 className="sr-only">
                    {profile.name}, {title} at {company}
                </h1>

                <div className="relative flex flex-1 flex-col justify-center gap-6 py-8 lg:gap-6 lg:py-6">
                    <motion.div style={{ y: nameY }} className="relative z-10 order-1">
                        <TypeLine text="whoami" delay={0.1} className="mb-3 text-sm text-fg-2" />
                        <HeroName first={profile.firstName} last={profile.lastName} />
                    </motion.div>

                    <HeroVisual
                        scatter={scatter}
                        className="relative order-2 -mx-[var(--gutter)] h-[42svh] min-h-64 lg:absolute lg:inset-y-0 lg:right-[-3%] lg:mx-0 lg:h-auto lg:w-[54%]"
                    />

                    <motion.div style={{ y: copyY, opacity: copyOpacity }} className="relative z-10 order-3 max-w-2xl lg:max-w-[46%]">
                        <p className="font-display text-[clamp(1.6rem,2.5vw,2.6rem)] leading-[1.05] font-medium tracking-[-0.035em]">
                            <RevealLines
                                immediate
                                delay={0.55}
                                lines={[
                                    <>
                                        {title} at <Accent>{company}</Accent>.
                                    </>,
                                ]}
                            />
                        </p>
                        <motion.p {...fadeUp(0.85)} className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-fg-2">
                            {hero.summary}
                        </motion.p>
                        <motion.div {...fadeUp(1)} className="mt-6 flex flex-wrap items-center gap-3">
                            <Magnetic>
                                <a
                                    href="#work"
                                    className="group eyebrow inline-flex h-12 items-center gap-3 rounded-full bg-fg pr-2 pl-6 text-bg transition-colors hover:bg-accent hover:text-on-accent"
                                >
                                    <RollText text="Projects" />
                                    <span className="grid size-8 place-items-center rounded-full bg-bg text-fg transition-transform duration-500 ease-out-expo group-hover:translate-y-0.5">
                                        <ArrowDown className="size-4" aria-hidden />
                                    </span>
                                </a>
                            </Magnetic>
                            {github && (
                                <Magnetic>
                                    <a
                                        href={github.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group eyebrow inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-fg transition-colors hover:border-fg"
                                    >
                                        <RollText text="GitHub" />
                                        <ArrowUpRight
                                            className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                            aria-hidden
                                        />
                                        <span className="sr-only">(opens in a new tab)</span>
                                    </a>
                                </Magnetic>
                            )}
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
}
