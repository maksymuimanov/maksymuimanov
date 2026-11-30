import { ArrowUpRight } from "lucide-react";
import { profile, socials } from "@/data/portfolio";
import { Accent } from "@/components/sections/SectionHeader";
import { RevealLines, FadeIn } from "@/components/ui/Reveal";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { DraggableBird } from "@/components/ui/PixelBird";

export function Contact() {
    const { title, company, since } = profile.current;

    return (
        <section id="contact" aria-labelledby="contact-title" className="relative pt-28 pb-24 md:pt-44 md:pb-32">
            <div className="shell">
                <p className="eyebrow border-t border-line pt-5 text-fg-3">Contact</p>

                <h2
                    id="contact-title"
                    className="mt-10 font-display text-[clamp(3.4rem,12.5vw,13rem)] leading-[0.82] font-semibold tracking-[-0.045em] [font-stretch:80%]"
                >
                    <RevealLines lines={[<>Say <Accent>hello.</Accent></>]} />
                </h2>

                <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-7">
                        <p className="eyebrow text-fg-3">Email</p>
                        <a
                            href={`mailto:${profile.email}`}
                            className="group mt-3 inline-block font-display text-[clamp(1.6rem,4.4vw,4rem)] leading-tight font-medium tracking-[-0.04em] break-all"
                        >
                            <span className="bg-[linear-gradient(var(--accent),var(--accent))] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-700 ease-out-expo group-hover:bg-[length:100%_2px]">
                                {profile.email}
                            </span>
                        </a>
                        <div className="mt-6">
                            <CopyEmailButton email={profile.email} className="h-11 px-5" />
                        </div>

                        <ul className="mt-14 border-t border-line">
                            {socials.map((social, i) => (
                                <FadeIn as="li" key={social.label} delay={i * 0.05} className="border-b border-line">
                                    <a
                                        href={social.href}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group relative grid grid-cols-[1fr_auto] items-center gap-4 overflow-hidden py-5 sm:grid-cols-[12rem_1fr_auto]"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="absolute inset-0 origin-bottom scale-y-0 bg-fg transition-transform duration-500 ease-out-expo group-hover:scale-y-100"
                                        />
                                        <span className="relative text-xl font-medium tracking-tight transition-colors duration-300 group-hover:translate-x-3 group-hover:text-bg sm:text-2xl">
                                            {social.label}
                                        </span>
                                        <span className="eyebrow relative hidden text-fg-3 transition-colors duration-300 group-hover:text-bg/70 sm:block">
                                            {social.handle}
                                        </span>
                                        <ArrowUpRight
                                            className="relative mr-3 size-5 transition-all duration-500 ease-out-expo group-hover:rotate-45 group-hover:text-bg"
                                            aria-hidden
                                        />
                                        <span className="sr-only">(opens in a new tab)</span>
                                    </a>
                                </FadeIn>
                            ))}
                        </ul>
                    </div>

                    <FadeIn className="lg:col-span-4 lg:col-start-9">
                        <div className="relative overflow-hidden border border-line bg-surface">
                            <div className="relative grid h-56 place-items-center border-b border-line bg-bg-2">
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 opacity-60"
                                    style={{
                                        backgroundImage:
                                            "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
                                        backgroundSize: "20px 20px",
                                    }}
                                />
                                <span className="eyebrow absolute right-4 bottom-4 text-fg-3">drag me</span>
                                <DraggableBird className="relative size-28" />
                            </div>
                            <div className="space-y-4 p-6">
                                <p className="eyebrow text-fg-3">Currently</p>
                                <p className="text-2xl leading-tight font-medium tracking-[-0.03em] text-fg">
                                    {title} at {company}
                                    <span className="mt-1 block text-sm font-normal tracking-normal text-fg-3">since {since}</span>
                                </p>
                                <p className="leading-snug text-fg-2">{profile.statusNote}</p>
                                <p className="eyebrow text-fg-3">{profile.location}</p>
                            </div>
                        </div>
                    </FadeIn>
                </div>
            </div>
        </section>
    );
}
