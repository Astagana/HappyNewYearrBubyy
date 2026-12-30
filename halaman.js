import { put, list, del } from '@vercel/blob';

const MOTIF = ['polos', 'hati', 'bintang', 'garis', 'kotak', 'bunga'];
const angka = (v, a, b) => Math.min(b, Math.max(a, Number(v) || 0));
const opsi = { access: 'public', addRandomSuffix: true };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'halaman/' });
      blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
      return res.json(await Promise.all(blobs.map(async b => ({ ...(await (await fetch(b.url)).json()), id: b.pathname }))));
    }
    if (req.method === 'DELETE') {
      const id = String(req.body?.id || '');
      if (!id.startsWith('halaman/')) return res.status(400).json({ error: 'Halaman nggak dikenal' });
      const target = (await list({ prefix: id })).blobs.find(b => b.pathname === id);
      if (target) {
        const h = await (await fetch(target.url)).json();
        await del([target.url, h.foto, ...(h.polaroid || []).map(p => p.foto)].filter(Boolean));
      }
      return res.json({ ok: true });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const { judul = '', teks = '', polaroid = [] } = req.body || {};
    if (!judul && !teks && !polaroid.length) return res.status(400).json({ error: 'Masih kosong' });
    const waktu = Date.now();
    const data = { judul: String(judul).slice(0, 60), teks: String(teks).slice(0, 700), polaroid: [] };
    for (const [i, p] of polaroid.slice(0, 6).entries()) {
      if (!String(p.foto).startsWith('data:image/jpeg;base64,')) continue;
      const isi = Buffer.from(p.foto.split(',')[1], 'base64');
      const { url } = await put(`foto/${waktu}-${i}.jpg`, isi, { ...opsi, contentType: 'image/jpeg' });
      data.polaroid.push({
        foto: url, cap: String(p.cap || '').slice(0, 40), motif: MOTIF.includes(p.motif) ? p.motif : 'polos',
        x: angka(p.x, 0, 100), y: angka(p.y, 0, 100), w: angka(p.w, 20, 70), r: angka(p.r, -10, 10)
      });
    }
    const { pathname } = await put(`halaman/${waktu}.json`, JSON.stringify(data), { ...opsi, contentType: 'application/json' });
    return res.json({ ...data, id: pathname });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Gagal, coba lagi' });
  }
}
