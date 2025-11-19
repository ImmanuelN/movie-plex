export const formatRuntime = (seconds?: number) => {
  if (!seconds) return null;
  const mins = Math.round(seconds / 60);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
};

export const formatYear = (start?: number, end?: number) => {
  if (!start) return '';
  if (end && end !== start) return `${start} - ${end}`;
  return `${start}`;

};

export default { formatRuntime, formatYear };
