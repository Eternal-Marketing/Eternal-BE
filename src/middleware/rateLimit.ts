import { Request, Response, NextFunction } from 'express';
import ENV from '../common/constants/ENV';
import { AppError } from './errorHandler';

interface RateLimitOptions {
  namespace: string;
  windowMs: number;
  max: number;
  message: string;
  keyGenerator?: (req: Request) => string;
}

interface Counter {
  count: number;
  resetAt: number;
}

const counters = new Map<string, Counter>();

const getDefaultKey = (req: Request): string => {
  return req.ip || req.socket.remoteAddress || 'unknown';
};

const cleanExpiredCounters = (): void => {
  const now = Date.now();
  for (const [key, counter] of counters.entries()) {
    if (counter.resetAt <= now) {
      counters.delete(key);
    }
  }
};

setInterval(cleanExpiredCounters, 60_000).unref();

export const createRateLimiter = ({
  namespace,
  windowMs,
  max,
  message,
  keyGenerator = getDefaultKey,
}: RateLimitOptions) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    const identity = keyGenerator(req);
    const key = `${namespace}:${identity}`;

    let counter = counters.get(key);
    if (!counter || counter.resetAt <= now) {
      counter = {
        count: 0,
        resetAt: now + windowMs,
      };
    }

    counter.count += 1;
    counters.set(key, counter);

    const remaining = Math.max(max - counter.count, 0);
    res.setHeader('X-RateLimit-Limit', String(max));
    res.setHeader('X-RateLimit-Remaining', String(remaining));
    res.setHeader(
      'X-RateLimit-Reset',
      String(Math.ceil(counter.resetAt / 1000))
    );

    if (counter.count > max) {
      res.setHeader(
        'Retry-After',
        String(Math.ceil((counter.resetAt - now) / 1000))
      );

      const error = new Error(message) as AppError;
      error.statusCode = 429;
      error.status = 'error';
      return next(error);
    }

    next();
  };
};

export const authLoginRateLimit = createRateLimiter({
  namespace: 'auth:login',
  windowMs: ENV.AuthLoginRateLimitWindowMs,
  max: ENV.AuthLoginRateLimitMax,
  message: 'Too many login attempts. Please try again later.',
});

export const authRefreshRateLimit = createRateLimiter({
  namespace: 'auth:refresh',
  windowMs: ENV.AuthRefreshRateLimitWindowMs,
  max: ENV.AuthRefreshRateLimitMax,
  message: 'Too many token refresh attempts. Please try again later.',
});
