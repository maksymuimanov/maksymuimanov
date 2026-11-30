/** Feature check kept separate from the 3D scene so it doesn't pull WebGL code into the main bundle. */
export function canUseWebGL2(): boolean {
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl2");
        const ok = !!gl;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
        return ok;
    } catch {
        return false;
    }
}
