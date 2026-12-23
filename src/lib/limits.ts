/** Sliding-window limiter: at most `max` hits per `windowMs` for each key (for example an IP). */
export function createRateLimiter(max: number, windowMs: number, now: () => number = Date.now) {
  const hits = new Map<string, number[]>();
  return function allow(key: string): boolean {
    const t = now();
    const recent = (hits.get(key) ?? []).filter((time) => t - time < windowMs);
    if (recent.length >= max) {
      hits.set(key, recent);
      return false;
    }
    recent.push(t);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, v] of hits) {
        if (v.every((time) => t - time >= windowMs)) hits.delete(k);
      }
    }
    return true;
  };
}

/** Hard cap on total calls per UTC day. When it is reached, callers must fall back to the manual form. */
export function createDailyCap(max: number, now: () => number = Date.now) {
  let day = Math.floor(now() / 86_400_000);
  let count = 0;
  return function take(): boolean {
    const today = Math.floor(now() / 86_400_000);
    if (today !== day) {
      day = today;
      count = 0;
    }
    if (count >= max) return false;
    count += 1;
    return true;
  };
}