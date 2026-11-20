type Problem = { message?: string } | null | undefined;

export function isNetworkError(problem: Problem): boolean {
  const text = (problem?.message ?? '').toLowerCase();
  return text.includes('network') || text.includes('fetch');
}

export function dbError(problem: Problem, fallback: string): Error {
  if (isNetworkError(problem)) {
    return new Error('No internet connection. Check your network and try again.');
  }
  return new Error(fallback);
}

export function formatTimeAgo(iso: string, now: number = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(iso).toLocaleDateString();
}
