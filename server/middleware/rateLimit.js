// A small "slow down" guard: each visitor (by IP address) gets only `max`
// attempts per `windowMs`. It protects the find/cancel endpoints from people
// guessing references. It keeps its counts in memory, so they reset when the
// server restarts. Phase 11 replaces this with a full rate-limiting library.

export function rateLimit({ windowMs, max, message }) {
  const hits = new Map(); // visitor -> times of their recent attempts

  // Tidy up old entries now and then so the Map never grows forever
  setInterval(() => {
    const cutoff = Date.now() - windowMs;
    for (const [key, times] of hits) {
      const fresh = times.filter((t) => t > cutoff);
      if (fresh.length > 0) hits.set(key, fresh);
      else hits.delete(key);
    }
  }, windowMs).unref(); // .unref() lets the server shut down normally

  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => t > now - windowMs);

    if (recent.length >= max) {
      const waitSeconds = Math.ceil((recent[0] + windowMs - now) / 1000);
      res.set("Retry-After", String(waitSeconds));
      return res.status(429).json({ message });
    }

    recent.push(now);
    hits.set(req.ip, recent);
    next();
  };
}
