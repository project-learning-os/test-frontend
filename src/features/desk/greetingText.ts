const LAST_VISIT = 'desk:last-visit';
const DAY = 86_400_000;

export function greetingFor(name: string, now: Date, lastVisit: number | null): string {
  if (now.getMonth() === 0 && now.getDate() === 1) return `Happy New Year, ${name}`;
  if (lastVisit === null) return `Welcome to your desk, ${name}`;
  if (now.getTime() - lastVisit > 7 * DAY) return `Good to see you again, ${name}`;

  const hour = now.getHours();
  if (hour < 5) return `Still up, ${name}?`;
  if (hour < 12) return `Good morning, ${name}`;
  if (hour < 17) return `Good afternoon, ${name}`;
  return `Good evening, ${name}`;
}

export function readLastVisit(userId: number): number | null {
  try {
    return Number(localStorage.getItem(`${LAST_VISIT}:${userId}`)) || null;
  } catch {
    return null;
  }
}

export function recordVisit(userId: number) {
  try {
    localStorage.setItem(`${LAST_VISIT}:${userId}`, String(Date.now()));
  } catch {
    return;
  }
}
