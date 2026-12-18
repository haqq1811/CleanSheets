/** Safely compiles a user regex. Returns { regex, error }. */
export function buildSafeRegex(pattern, flags = 'g') {
  if (!pattern) return { regex: null, error: '' };
  try {
    const clean = Array.from(new Set(flags.split('').filter((f) => ['g', 'i', 'm', 's', 'u'].includes(f)))).join('');
    return { regex: new RegExp(pattern, clean), error: '' };
  } catch (err) {
    return { regex: null, error: err.message || 'Invalid regular expression' };
  }
}
