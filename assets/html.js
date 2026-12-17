export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
export const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//i.test(u) ? u : '#')
