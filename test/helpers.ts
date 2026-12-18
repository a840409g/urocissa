export const jsonRes = (body, ok = true) => ({ ok, status: ok ? 200 : 404, json: async () => body })
export const htmlRes = () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('not json') } })
export const files = (map) => async (url) => (url in map ? map[url] : { ok: false, status: 404, json: async () => { throw new Error('404') } })
export const day = (date, ids = ['1']) => ({ daily: 'tech', date, title: date, items: ids.map((id) => ({ id, section: 'ai', title: 't' + id, summary: 's', url: 'https://x.example/' + id, source: 'x' })) })
export const dailies = { dailies: [{ id: 'tech', name: '技術日報', theme: 'tech' }] }
