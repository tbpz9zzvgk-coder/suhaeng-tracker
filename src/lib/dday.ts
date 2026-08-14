export function getDdayCount(dueDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDate + "T00:00:00");
  const diffMs = due.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDday(dueDate: string): string {
  const d = getDdayCount(dueDate);
  if (d === 0) return "D-DAY";
  if (d > 0) return `D-${d}`;
  return `D+${Math.abs(d)}`;
}

export function ddayColorClass(dueDate: string, completed: boolean): string {
  if (completed) return "bg-gray-100 text-gray-400";
  const d = getDdayCount(dueDate);
  if (d < 0) return "bg-gray-300 text-gray-600";
  if (d <= 1) return "bg-red-100 text-red-600";
  if (d <= 3) return "bg-orange-100 text-orange-600";
  return "bg-blue-50 text-blue-600";
}
