import { Request, Response } from "express";

/**
 * Limiteur de débit minimaliste en mémoire (sans dépendance).
 * Suffisant pour une instance unique (Render gratuit) ; à remplacer par un
 * stockage partagé (Redis) si l'API passe à plusieurs instances.
 */
interface Options {
  windowMs: number;
  max: number;
  message: string;
  keyPrefix: string;
}

export const rateLimit = ({ windowMs, max, message, keyPrefix }: Options) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  // Nettoyage périodique pour ne pas faire grossir la Map.
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, windowMs).unref();

  return (req: Request, res: Response, next: () => void): void => {
    const key = `${keyPrefix}:${req.ip}`;
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      res.setHeader("Retry-After", String(retryAfter));
      res.status(429).json({ message });
      return;
    }
    next();
  };
};

export const authLimiter = rateLimit({
  keyPrefix: "auth",
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Trop de tentatives. Réessayez dans quelques minutes.",
});
