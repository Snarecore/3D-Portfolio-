// Keep controls usable even if the browser denies storage or runs out of quota.
const memory = new Map<string, string>();
export const preferences = {
    getItem(key: string): string | null {
        if (memory.has(key)) return memory.get(key)!;
        try {
            return window.localStorage.getItem(key);
        } catch {
            return null;
        }
    },
    setItem(key: string, value: string) {
        try {
            window.localStorage.setItem(key, value);
            memory.delete(key);
        } catch {
            memory.set(key, value);
        }
    },
};
