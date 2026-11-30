import { type CSSProperties, useId, useMemo, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Diagram, DiagramNode } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const WIDTH = 600;
const HEIGHT = 380;

/** Connects two nodes with a smooth curve, leaving from the sides that face each other. */
function edgePath(from: DiagramNode, to: DiagramNode) {
    const horizontal = to.x >= from.x + from.w || from.x >= to.x + to.w;
    if (horizontal) {
        const forward = to.x > from.x;
        const sx = forward ? from.x + from.w : from.x;
        const ex = forward ? to.x : to.x + to.w;
        const sy = from.y + from.h / 2;
        const ey = to.y + to.h / 2;
        const k = Math.abs(ex - sx) / 2;
        return `M ${sx} ${sy} C ${sx + (forward ? k : -k)} ${sy}, ${ex - (forward ? k : -k)} ${ey}, ${ex} ${ey}`;
    }
    const down = to.y > from.y;
    const sx = from.x + from.w / 2;
    const ex = to.x + to.w / 2;
    const sy = down ? from.y + from.h : from.y;
    const ey = down ? to.y : to.y + to.h;
    const k = Math.abs(ey - sy) / 2;
    return `M ${sx} ${sy} C ${sx} ${sy + (down ? k : -k)}, ${ex} ${ey - (down ? k : -k)}, ${ex} ${ey}`;
}

/**
 * A project's architecture as an animated system diagram. Packets travel along
 * every edge; hovering or focusing a component highlights its connections.
 */
export function SystemDiagram({ diagram, title }: { diagram: Diagram; title: string }) {
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState<string | null>(null);
    const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
    const byId = useMemo(() => new Map(diagram.nodes.map((node) => [node.id, node])), [diagram]);

    const edges = diagram.edges.map(([from, to]) => {
        const a = byId.get(from)!;
        const b = byId.get(to)!;
        return { key: `${from}-${to}`, from, to, d: edgePath(a, b), text: `${a.label} → ${b.label}` };
    });
    const linked = (id: string) =>
        active === null || active === id || edges.some((e) => (e.from === active && e.to === id) || (e.to === active && e.from === id));

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-auto w-full overflow-visible"
            role="img"
            aria-labelledby={`${uid}-title ${uid}-desc`}
        >
            <title id={`${uid}-title`}>{`${title} architecture: ${diagram.caption}`}</title>
            <desc id={`${uid}-desc`}>{edges.map((e) => e.text).join(". ")}</desc>
            <defs>
                <marker id={`${uid}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                    <path d="M 0 0 L 8 4 L 0 8 z" className="fill-fg-3" />
                </marker>
            </defs>

            {edges.map((edge, i) => {
                const on = active !== null && (edge.from === active || edge.to === active);
                const dim = active !== null && !on;
                return (
                    <g key={edge.key} className={cn("transition-opacity duration-300", dim && "opacity-20")}>
                        <path
                            d={edge.d}
                            fill="none"
                            strokeWidth={1.2}
                            markerEnd={`url(#${uid}-arrow)`}
                            className={cn("transition-colors duration-300", on ? "stroke-accent" : "stroke-line-strong")}
                        />
                        {!reduceMotion && (
                            <path
                                d={edge.d}
                                fill="none"
                                pathLength={100}
                                strokeWidth={3}
                                strokeLinecap="round"
                                className="diagram-flow stroke-phosphor"
                                style={{ "--delay": `${i * 0.37}s` } as CSSProperties}
                            />
                        )}
                    </g>
                );
            })}

            {diagram.nodes.map((node) => {
                const core = node.kind === "core";
                const external = node.kind === "external";
                const highlighted = active === node.id;
                return (
                    <g
                        key={node.id}
                        tabIndex={0}
                        role="button"
                        aria-label={`${node.label}${node.detail ? `, ${node.detail}` : ""}`}
                        onPointerEnter={() => setActive(node.id)}
                        onPointerLeave={() => setActive(null)}
                        onFocus={() => setActive(node.id)}
                        onBlur={() => setActive(null)}
                        className={cn("cursor-default outline-none transition-opacity duration-300", !linked(node.id) && "opacity-30")}
                    >
                        <rect
                            x={node.x}
                            y={node.y}
                            width={node.w}
                            height={node.h}
                            rx={5}
                            strokeWidth={highlighted ? 1.6 : 1}
                            strokeDasharray={external ? "4 3" : undefined}
                            className={cn(
                                "transition-colors duration-300",
                                core ? "fill-forest stroke-accent" : "fill-surface",
                                !core && (highlighted ? "stroke-accent" : "stroke-line-strong"),
                            )}
                        />
                        <text
                            x={node.x + 12}
                            y={node.y + (node.items || node.detail ? 22 : node.h / 2 + 5)}
                            className={cn("fill-fg text-[13px] font-medium", core && "fill-accent-text")}
                        >
                            {node.label}
                        </text>
                        {node.detail && (
                            <text x={node.x + 12} y={node.y + 40} className="fill-fg-3 font-mono text-[10px]">
                                {node.detail}
                            </text>
                        )}
                        {node.items?.map((item, i) => (
                            <g key={item}>
                                <rect
                                    x={node.x + 10}
                                    y={node.y + 36 + i * 30}
                                    width={node.w - 20}
                                    height={24}
                                    rx={3}
                                    className="fill-bg stroke-line"
                                />
                                <text x={node.x + 20} y={node.y + 52 + i * 30} className="fill-fg-2 font-mono text-[10px]">
                                    {item}
                                </text>
                            </g>
                        ))}
                    </g>
                );
            })}
        </svg>
    );
}
