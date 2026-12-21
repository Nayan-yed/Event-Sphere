export function formatEventDate(dateStr: string): string {
  if (!dateStr) return 'TBD';
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return dateStr;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoStr: string | null): string {
  if (!isoStr) return '—';
  const date = new Date(isoStr);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getCategoryGradient(category: string): string {
  switch (category) {
    case 'Hackathon':
      return 'from-indigo-600 via-purple-600 to-fuchsia-600';
    case 'Technical Conference':
      return 'from-blue-600 via-indigo-600 to-violet-600';
    case 'Workshop':
      return 'from-cyan-600 via-blue-600 to-indigo-600';
    case 'Developer Meetup':
      return 'from-violet-600 via-purple-600 to-indigo-600';
    case 'Educational':
      return 'from-emerald-600 via-teal-600 to-cyan-600';
    case 'Corporate':
      return 'from-slate-600 via-indigo-700 to-slate-800';
    case 'Community Gathering':
      return 'from-amber-600 via-orange-600 to-rose-600';
    case 'Personal Celebration':
      return 'from-pink-600 via-rose-600 to-purple-600';
    case 'Nonprofit':
      return 'from-teal-600 via-emerald-600 to-blue-600';
    default:
      return 'from-indigo-600 via-purple-600 to-blue-600';
  }
}
