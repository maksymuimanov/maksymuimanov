import { lazy, Suspense, useCallback, useRef, useState } from "react";
import type { MotionValue } from "motion/react";
import type { SceneTelemetry } from "@/components/hero/voxel-scene";
import { PixelBird } from "@/components/ui/PixelBird";
import { canUseWebGL2 } from "@/lib/webgl";
import { cn } from "@/lib/utils";

const VoxelBird = lazy(() => import("@/components/hero/VoxelBird"));

const fmt = (value: number) => `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(1).padStart(4, "0")}°`;

/**
 * The hero's centrepiece: the favicon bird rebuilt from bits, framed like an
 * object loaded into a 3D inspector. The readouts are live values from the
 * renderer (frame rate, rotation, voxel count), not decoration.
 */
export function HeroVisual({ scatter, className }: { scatter: MotionValue<number>; className?: string }) {
    const [webgl] = useState(canUseWebGL2);
    const [failed, setFailed] = useState(false);
    const onError = useCallback(() => setFailed(true), []);
    const use3d = webgl && !failed;

    const fpsRef = useRef<HTMLSpanElement>(null);
    const rotRef = useRef<HTMLSpanElement>(null);
    const countRef = useRef<HTMLSpanElement>(null);
    const onTelemetry = useCallback((t: SceneTelemetry) => {
        if (fpsRef.current) fpsRef.current.textContent = String(Math.round(t.fps)).padStart(2, "0");
        if (rotRef.current) rotRef.current.textContent = `x ${fmt(t.rotX)}  y ${fmt(t.rotY)}`;
        if (countRef.current) countRef.current.textContent = t.count.toLocaleString("en-US");
    }, []);

    return (
        <div className={cn("pointer-events-none", className)}>
            {/* Contact shadow that grounds the object. */}
            <div
                aria-hidden="true"
                className="absolute bottom-[14%] left-1/2 h-6 w-[34%] -translate-x-1/2 rounded-[50%] bg-black/40 blur-xl dark:bg-phosphor/10"
            />

            {use3d ? (
                <Suspense fallback={null}>
                    <VoxelBird scatter={scatter} onError={onError} onTelemetry={onTelemetry} />
                </Suspense>
            ) : (
                <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
                    <PixelBird className="w-[40%] max-w-72 motion-safe:animate-[float_6s_ease-in-out_infinite]" />
                </div>
            )}

            {/* Inspector frame */}
            <div aria-hidden="true" className="absolute inset-3 font-mono text-[0.66rem] text-fg-3 sm:inset-6">
                {(["top-0 left-0 border-t border-l", "top-0 right-0 border-t border-r", "bottom-0 left-0 border-b border-l", "right-0 bottom-0 border-r border-b"] as const).map(
                    (corner) => (
                        <span key={corner} className={cn("absolute size-4 border-line-strong", corner)} />
                    ),
                )}
                <span className="absolute top-2 left-6">
                    m.png<span className="hidden sm:inline"> · 16×16 px → voxel mesh</span>
                    <span className="hidden pointer-fine:xl:inline"> · move cursor to probe</span>
                </span>
                <span className="absolute top-2 right-6 flex items-center gap-2">
                    <span className="size-1.5 rounded-full bg-phosphor" />
                    {use3d ? (
                        <>
                            <span ref={fpsRef}>--</span> fps
                        </>
                    ) : (
                        "static"
                    )}
                </span>
                <span className="absolute bottom-2 left-6 hidden sm:block">
                    <span ref={countRef} className="text-fg-2">
                        ----
                    </span>{" "}
                    voxels · 0/1 per face
                </span>
                <span ref={rotRef} className="absolute right-6 bottom-2 hidden whitespace-pre tabular-nums sm:block">
                    x +00.0° y +00.0°
                </span>
            </div>
        </div>
    );
}
