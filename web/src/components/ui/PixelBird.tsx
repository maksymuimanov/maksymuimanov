import { motion } from "motion/react";
import { BIRD_PALETTE, BIRD_ROWS } from "@/lib/bird";
import { cn } from "@/lib/utils";

const PIXELS = BIRD_ROWS.flatMap((row, y) =>
    Array.from(row).flatMap((key, x) => (key === "." ? [] : [{ x, y, fill: BIRD_PALETTE[key] }])),
);

/** The pixel-bird mascot as crisp SVG pixels (scales without blurring). */
export function PixelBird({ className, title }: { className?: string; title?: string }) {
    return (
        <svg
            viewBox="0 1 16 15"
            shapeRendering="crispEdges"
            className={className}
            role={title ? "img" : undefined}
            aria-hidden={title ? undefined : true}
        >
            {title && <title>{title}</title>}
            {PIXELS.map(({ x, y, fill }) => (
                <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} />
            ))}
        </svg>
    );
}

/** The draggable mascot from the original site's status popover — it springs back home when released. */
export function DraggableBird({ className }: { className?: string }) {
    return (
        <motion.div
            drag
            dragSnapToOrigin
            dragElastic={0.6}
            whileHover={{ rotate: -6, scale: 1.06 }}
            whileDrag={{ scale: 1.25, rotate: 12, cursor: "grabbing" }}
            transition={{ type: "spring", stiffness: 300, damping: 14 }}
            className={cn("cursor-grab touch-none select-none", className)}
            title="Drag me"
        >
            <PixelBird className="size-full drop-shadow-[0_6px_0_rgb(0_0_0/0.15)]" />
        </motion.div>
    );
}
