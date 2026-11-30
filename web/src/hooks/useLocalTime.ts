import { useSyncExternalStore } from "react";

const formatters = new Map<string, Intl.DateTimeFormat>();

const getFormatter = (timeZone: string) => {
    let formatter = formatters.get(timeZone);
    if (!formatter) {
        formatter = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
        formatters.set(timeZone, formatter);
    }
    return formatter;
};

const subscribe = (onChange: () => void) => {
    const id = window.setInterval(onChange, 10_000);
    return () => window.clearInterval(id);
};

/** Current wall-clock time ("HH:MM") in the given IANA time zone, refreshed every few seconds. */
export function useLocalTime(timeZone: string) {
    return useSyncExternalStore(subscribe, () => getFormatter(timeZone).format(Date.now()));
}
