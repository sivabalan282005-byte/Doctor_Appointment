export const TZ = "Asia/Kolkata";

// "2026-12-14" in India time
export const dayKey = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: TZ });

export const timeText = (d) =>
  new Date(d).toLocaleTimeString("en-IN", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

export function dayTitle(key) {
  if (key === dayKey(new Date())) return "Today";
  if (key === dayKey(Date.now() + 24 * 60 * 60 * 1000)) return "Tomorrow";
  return new Date(`${key}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    timeZone: TZ, weekday: "long", day: "numeric", month: "short", year: "numeric",
  });
}