import { lazy, Suspense, useCallback, useState } from "react";
import type { MotionValue } from "motion/react";
import { PixelBird } from "@/components/ui/PixelBird";
import { canUseWebGL2 } from "@/lib/webgl";
import { cn } from "@/lib/utils";

const VoxelBird = lazy(() => import("@/components/hero/VoxelBird"));

/**
 * The hero's spatial centrepiece: the pixel-bird mascot rebuilt as a voxel
 * sculpture. Without WebGL2 the flat pixel bird stands in (gently floating),
 * so the composition never has a hole in it.
 */
export function HeroVisual({ scatter, className }: { scatter: MotionValue<number>; className?: string }) {
    const [webgl] = useState(canUseWebGL2);
    const [failed, setFailed] = useState(false);
    const onError = useCallback(() => setFailed(true), []);
    const use3d = webgl && !failed;

    return (
        <div className={cn("pointer-events-none", className)}>
            {/* Contact shadow that grounds the object. */}
            <div
                aria-hidden="true"
                className="absolute bottom-[12%] left-1/2 h-6 w-[34%] -translate-x-1/2 rounded-[50%] bg-fg/15 blur-xl"
            />

            {use3d ? (
                <Suspense fallback={null}>
                    <VoxelBird scatter={scatter} onError={onError} />
                </Suspense>
            ) : (
                <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
                    <PixelBird className="w-[40%] max-w-72 motion-safe:animate-[float_6s_ease-in-out_infinite]" />
                </div>
            )}
        </div>
    );
}
