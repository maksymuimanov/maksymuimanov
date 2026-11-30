import { ArrowUp } from "lucide-react";
import { navigation, profile } from "@/data/portfolio";
import { useLocalTime } from "@/hooks/useLocalTime";
import { RollText } from "@/components/ui/RollText";

export function Footer() {
    const time = useLocalTime(profile.timeZone);

    return (
        <footer className="relative border-t border-line md:pb-7">
            <div className="shell grid gap-10 py-12 md:grid-cols-12">
                <div className="md:col-span-5">
                    <p className="font-display text-2xl font-medium tracking-tight">{profile.name}</p>
                    <p className="mt-2 text-sm leading-relaxed text-fg-2">
                        {profile.current.title} at {profile.current.company}, {profile.location.split(",")[0]}.
                    </p>
                </div>
                <nav aria-label="Footer" className="md:col-span-4">
                    <ul className="grid grid-cols-2 gap-y-2">
                        {navigation.map((item) => (
                            <li key={item.id}>
                                <a href={`#${item.id}`} className="group eyebrow text-fg-2 hover:text-fg">
                                    <RollText text={item.label} />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="flex items-start justify-between gap-6 md:col-span-3 md:flex-col md:items-end">
                    <p className="eyebrow text-fg-3">
                        Local time <span className="text-fg tabular-nums">{time}</span>
                    </p>
                    <a
                        href="#top"
                        className="group eyebrow inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-fg transition-colors hover:border-fg"
                    >
                        <RollText text="Back to top" />
                        <ArrowUp className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5" aria-hidden />
                    </a>
                </div>
            </div>
            <div className="shell flex flex-wrap items-end justify-between gap-4 pb-8">
                <p className="eyebrow text-fg-3">© {new Date().getFullYear()} {profile.name}</p>
                <p className="eyebrow text-fg-3">Built with React, Motion and ogl</p>
            </div>
        </footer>
    );
}
