import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** Copies the email to the clipboard and announces the result to screen readers. */
export function CopyEmailButton({ email, className }: { email: string; className?: string }) {
    const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

    useEffect(() => {
        if (status === "idle") return;
        const id = window.setTimeout(() => setStatus("idle"), 1800);
        return () => window.clearTimeout(id);
    }, [status]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email);
            setStatus("copied");
        } catch {
            setStatus("failed");
        }
    };

    return (
        <button
            type="button"
            onClick={copy}
            className={cn(
                "eyebrow inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-fg transition-colors hover:border-fg hover:bg-fg hover:text-bg",
                className,
            )}
        >
            {status === "copied" ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
            <span aria-live="polite">
                {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy email"}
            </span>
        </button>
    );
}
