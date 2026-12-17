export const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export const dateTime = (d) =>
  new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });