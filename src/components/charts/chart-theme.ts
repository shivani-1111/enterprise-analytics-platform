/** One visual language for every chart: neutral scaffolding, data in brand colours. */
export const CHART = {
  primary: "#176B55",
  primarySoft: "#A8D8C6",
  grid: "#E9EEED",
  axis: { fill: "#6B7774", fontSize: 12 },
  cursor: "#D3ECE2",
} as const;

/** Restrained categorical palette anchored on the brand green; ordered for adjacent contrast. */
export const CATEGORY_COLORS = ["#176B55", "#5B8DB8", "#C9A24B", "#3F9C7F", "#8A6FB0", "#C46D5E", "#7A8B87", "#2F5D8A"];

export const colorForIndex = (i: number) => CATEGORY_COLORS[i % CATEGORY_COLORS.length];
