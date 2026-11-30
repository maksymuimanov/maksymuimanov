import { useEffect, useState } from "react";

/** Returns the id of the section currently crossing the middle of the viewport. */
export function useActiveSection(ids: readonly string[]) {
    const [active, setActive] = useState<string | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) setActive(entry.target.id);
                }
            },
            { rootMargin: "-45% 0px -50% 0px" },
        );
        const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
        elements.forEach((el) => observer.observe(el));

        const top = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setActive(null);
        }, { rootMargin: "0px 0px -60% 0px" });
        const hero = document.getElementById("top");
        if (hero) top.observe(hero);

        return () => {
            observer.disconnect();
            top.disconnect();
        };
    }, [ids]);

    return active;
}
