export const isDate = (v) => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v)
export const isName = (v) => typeof v === 'string' && /^[a-z][a-z0-9-]*$/.test(v)
