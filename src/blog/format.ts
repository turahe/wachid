export function formatArticleDate(iso: string): string {
  const date = iso.includes("T") ? new Date(iso) : new Date(`${iso}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function readingLabel(minutes: number): string {
  return `${minutes} min read`;
}
