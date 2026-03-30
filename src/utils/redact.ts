const SENSITIVE_KEY_PATTERNS = [
  'password',
  'passwd',
  'pwd',
  'token',
  'authorization',
  'cookie',
  'secret',
  'api_key',
  'apikey',
];

const REDACTED = '[REDACTED]';

const isSensitiveKey = (key: string): boolean => {
  const normalized = key.toLowerCase().replace(/[-\s]/g, '_');
  return SENSITIVE_KEY_PATTERNS.some(pattern => normalized.includes(pattern));
};

export const redactSensitiveData = <T>(value: T): T => {
  if (Array.isArray(value)) {
    return value.map(item => redactSensitiveData(item)) as T;
  }

  if (value !== null && typeof value === 'object') {
    const redacted: Record<string, unknown> = {};

    for (const [key, nestedValue] of Object.entries(
      value as Record<string, unknown>
    )) {
      redacted[key] = isSensitiveKey(key)
        ? REDACTED
        : redactSensitiveData(nestedValue);
    }

    return redacted as T;
  }

  return value;
};
