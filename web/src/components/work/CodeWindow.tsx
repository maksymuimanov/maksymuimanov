import type { ReactNode } from "react";
import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/ui/Reveal";

const TOKEN = /(@\w+)|("(?:[^"\\]|\\.)*")|(\b(?:public|private|class|return|new|static|final|void|import|package)\b)|(\b\d+(?:\.\d+)?[FDL]?\b)|(\b[A-Z]\w*\b)/g;

/** A tiny Java highlighter — just enough for the showcase snippet, coloured with theme tokens. */
function highlight(line: string): ReactNode[] {
    const out: ReactNode[] = [];
    let last = 0;
    for (const match of line.matchAll(TOKEN)) {
        const start = match.index ?? 0;
        if (start > last) out.push(line.slice(last, start));
        const [text, annotation, string, keyword, number] = match;
        const className = annotation
            ? "text-accent-text"
            : string
              ? "text-[var(--code-string)]"
              : keyword
                ? "font-semibold text-fg"
                : number
                  ? "text-[var(--code-number)]"
                  : "text-fg";
        out.push(
            <span key={start} className={className}>
                {text}
            </span>,
        );
        last = start + text.length;
    }
    if (last < line.length) out.push(line.slice(last));
    return out;
}

/** Real usage of the library as live, themable code. Lines appear when scrolled into view. */
export function CodeWindow({ file, code, label }: { file: string; code: string; label: string }) {
    const lines = code.split("\n");

    return (
        <figure className="overflow-hidden rounded-md border border-line-strong bg-surface shadow-[0_30px_60px_-30px_rgb(0_0_0/0.45)]">
            <figcaption className="border-b border-line px-4 py-2.5 font-mono text-[0.7rem] text-fg-3">{file}</figcaption>
            <motion.pre
                aria-label={label}
                className="overflow-x-auto p-4 font-mono text-[0.62rem] leading-[1.7] text-fg-2 sm:text-[0.72rem]"
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, margin: "-15% 0px" }}
            >
                <code>
                    {lines.map((line, i) => (
                        <motion.span
                            key={i}
                            className="block whitespace-pre"
                            variants={{ hidden: { opacity: 0, x: -8 }, shown: { opacity: 1, x: 0 } }}
                            transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.2 + i * 0.05 }}
                        >
                            <span className="mr-4 inline-block w-4 text-right text-fg-3/60 select-none" aria-hidden="true">
                                {i + 1}
                            </span>
                            {highlight(line)}
                        </motion.span>
                    ))}
                </code>
            </motion.pre>
        </figure>
    );
}
