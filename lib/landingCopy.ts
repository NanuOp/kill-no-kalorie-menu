/** Generate the "N Cities. One Journey." heading for Quest 03. */
export function citiesJourneyHeading(cityCount: number, customHeading: string): string {
  if (customHeading.trim()) return customHeading;
  return `${cityCount} Cities. One Journey.`;
}

/** Generate the footer tagline based on branch count and settings. */
export function footerTagline(branchCount: number, customTagline: string): string {
  if (customTagline.trim()) return customTagline;
  if (branchCount > 1) return `Available across ${branchCount} locations`;
  return "Order online · Fast delivery";
}
