// Dune Companion — "5 min ago", "yesterday": when the wiki's data was read.
export function shortAgo(ts) {
    if (!ts) return "";
    const min = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (min < 2) return "just now";
    if (min < 60) return `${min} min ago`;
    const h = Math.round(min / 60);
    if (h < 24) return `${h} h ago`;
    const d = Math.round(h / 24);
    return d === 1 ? "yesterday" : `${d} days ago`;
}
