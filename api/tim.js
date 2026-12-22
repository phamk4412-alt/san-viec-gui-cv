// Lấy tin tuyển dụng thô cho trang web. Chỉ gọi hai địa chỉ cố định bên dưới.
// GET  /api/tim  : bài mới ở mục Việc làm - thực tập, diễn đàn UIT (công khai), lưu đệm 1 giờ
// POST /api/tim  : tìm web qua Tavily bằng key của người dùng, key không được lưu hay ghi log
const UIT = 'https://forum.uit.edu.vn';
const UA = { 'User-Agent': 'san-viec-gui-cv (github.com/phamk4412-alt/san-viec-gui-cv)', Accept: 'application/json' };
const ORIGIN = ['https://phamk4412-alt.github.io', 'https://san-viec-gui-cv.vercel.app'];

const chu = h => String(h || '')
  .replace(/<(br|\/p|\/li|\/h\d|\/div|\/tr)[^>]*>/gi, '\n')
  .replace(/<a [^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&hellip;/g, '…').replace(/&amp;/g, '&')
  .replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();

async function lay(url, opt = {}) {
  const r = await fetch(url, { ...opt, signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
  return r.json();
}

async function uit(trang) {
  const d = await lay(UIT + '/c/ho-tro-doi-song/viec-lam-thuc-tap/32.json' + (trang ? '?page=1' : ''), { headers: UA });
  const moc = Date.now() - 60 * 864e5;
  const L = (d.topic_list?.topics || []).filter(t => !t.pinned && !t.closed && !t.archived && Date.parse(t.created_at) > moc).slice(0, 30);
  const out = [];
  for (let i = 0; i < L.length; i += 5) {
    const r = await Promise.allSettled(L.slice(i, i + 5).map(async t => {
      const x = await lay(`${UIT}/t/${Number(t.id)}.json`, { headers: UA });
      return { tieude: chu(t.title), url: `${UIT}/t/${t.slug}/${Number(t.id)}`, ngay: t.created_at.slice(0, 10), noidung: chu(x.post_stream?.posts?.[0]?.cooked).slice(0, 5000) };
    }));
    for (const x of r) if (x.status === 'fulfilled' && x.value.noidung) out.push(x.value);
  }
  return out;
}

module.exports = async (req, res) => {
  const o = req.headers.origin;
  res.setHeader('Vary', 'Origin');
  if (ORIGIN.includes(o)) {
    res.setHeader('Access-Control-Allow-Origin', o);
    res.setHeader('Access-Control-Allow-Headers', 'content-type, x-tavily-key');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  try {
    if (req.method === 'GET') {
      const tin = await uit(req.query?.trang === '1');
      if (tin.length) res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=3600');
      return res.status(200).json({ tin });
    }
    if (req.method !== 'POST') return res.status(405).json({ loi: 'Không hỗ trợ' });
    const key = req.headers['x-tavily-key'], q = req.body?.q;
    if (typeof key !== 'string' || !key || typeof q !== 'string' || !q || q.length > 300) return res.status(400).json({ loi: 'Thiếu key hoặc từ khóa' });
    res.setHeader('Cache-Control', 'no-store');
    const d = await lay('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ query: q, max_results: 10, time_range: 'month', country: 'vietnam', include_raw_content: 'text' })
    });
    return res.status(200).json({ tin: (d.results || []).map(x => ({ tieude: x.title, url: x.url, ngay: String(x.published_date || ''), noidung: String(x.raw_content || x.content || '').slice(0, 5000) })) });
  } catch (e) {
    const s = e.status;
    return res.status(s === 401 || s === 429 || s === 432 ? s : 502).json({ loi: s === 401 ? 'Tavily key không đúng' : s === 429 || s === 432 ? 'Đã hết lượt tìm của Tavily' : 'Nguồn tin đang không trả lời' });
  }
};
