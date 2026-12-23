export function formatArticleDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${iso}T00:00:00`));
}

export function readingLabel(minutes: number): string {
  return `${minutes} min read`;
}
