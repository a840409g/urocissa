export const safeUrl = (u: unknown): string => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : '#')
