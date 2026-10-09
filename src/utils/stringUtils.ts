/**
 * Safe String Normalization Utilities
 * Prevents runtime crashes from undefined, null, or non-string values when calling .replace(), .toLowerCase(), .trim(), etc.
 */

export function safeString(val: unknown, fallback = ''): string {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') return val;
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

export function safeReplace(
  val: unknown,
  searchValue: string | RegExp,
  replaceValue: string,
  fallback = ''
): string {
  const str = safeString(val, fallback);
  try {
    return str.replace(searchValue, replaceValue);
  } catch {
    return fallback;
  }
}

export function safeLowerCase(val: unknown, fallback = ''): string {
  const str = safeString(val, fallback);
  try {
    return str.toLowerCase();
  } catch {
    return fallback;
  }
}

export function safeUpperCase(val: unknown, fallback = ''): string {
  const str = safeString(val, fallback);
  try {
    return str.toUpperCase();
  } catch {
    return fallback;
  }
}

export function safeTrim(val: unknown, fallback = ''): string {
  const str = safeString(val, fallback);
  try {
    return str.trim();
  } catch {
    return fallback;
  }
}
