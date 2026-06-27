export const formatTimeAgo = (date: Date, includeAgo = true): string => {
  const suffix = includeAgo ? " ago" : "";
  const seconds = Math.max(0, Math.floor((new Date().getTime() - date.getTime()) / 1000));

  if (seconds < 60) return `${seconds}s${suffix}`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m${suffix}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h${suffix}`;
  const days = Math.floor(hours / 24);
  return `${days}d${suffix}`;
};

/**
 * Formats an ISO timestamp as a human-readable relative string (e.g. "3m ago")
 * rendered in the viewer's local timezone. Returns an empty string for invalid input.
 */
export const formatRelativeTime = (iso: string): string => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return formatTimeAgo(date);
};
