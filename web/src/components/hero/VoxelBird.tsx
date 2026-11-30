import { useEffect, useRef } from "react";
import { type MotionValue, useReducedMotion } from "motion/react";
import { type SceneTelemetry, VoxelBirdScene } from "@/components/hero/voxel-scene";
import { useTheme } from "@/theme/useTheme";

/** React shell around the imperative ogl scene. Loaded lazily as its own chunk. */
export default function VoxelBird({
    scatter,
    onError,
    onTelemetry,
}: {
    scatter: MotionValue<number>;
    onError: () => void;
    onTelemetry?: (telemetry: SceneTelemetry) => void;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const sceneRef = useRef<VoxelBirdScene | null>(null);
    const { theme } = useTheme();
    const themeRef = useRef(theme);
    const reduceMotion = useReducedMotion() ?? false;

    useEffect(() => {
        themeRef.current = theme;
        sceneRef.current?.setTheme(theme);
    }, [theme]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let scene: VoxelBirdScene;
        try {
            scene = new VoxelBirdScene(canvas, { theme: themeRef.current, reducedMotion: reduceMotion, onTelemetry });
        } catch (error) {
            console.warn("[hero] 3D scene unavailable, falling back to the flat bird.", error);
            onError();
            return;
        }
        sceneRef.current = scene;
        scene.setScatter(scatter.get());
        const unsubscribe = scatter.on("change", (value) => scene.setScatter(value));

        return () => {
            unsubscribe();
            scene.dispose();
            sceneRef.current = null;
        };
    }, [reduceMotion, scatter, onError, onTelemetry]);

    return <canvas ref={canvasRef} className="absolute inset-0 size-full" aria-hidden="true" />;
}
