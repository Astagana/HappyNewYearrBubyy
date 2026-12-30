import { put, list } from '@vercel/blob';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const kode = process.env.KODE_RAHASIA;
  if (!kode || decodeURIComponent(req.headers['x-kode'] || '') !== kode)
    return res.status(401).json({ error: 'Kode salah' });
  try {
    if (req.method === 'GET') {
      const { blobs } = await list({ prefix: 'halaman/' });
      blobs.sort((a, b) => a.pathname.localeCompare(b.pathname));
      return res.json(await Promise.all(blobs.map(b => fetch(b.url).then(r => r.json()))));
    }
    if (req.method !== 'POST') return res.status(405).end();
    const { judul = '', teks = '', foto = '' } = req.body || {};
    if (!judul && !teks && !foto) return res.status(400).json({ error: 'Masih kosong' });
    const id = Date.now();
    const data = { judul: String(judul).slice(0, 60), teks: String(teks).slice(0, 700), foto: '' };
    const opsi = { access: 'public', addRandomSuffix: true };
    if (foto.startsWith('data:image/jpeg;base64,')) {
      const isi = Buffer.from(foto.split(',')[1], 'base64');
      data.foto = (await put(`foto/${id}.jpg`, isi, { ...opsi, contentType: 'image/jpeg' })).url;
    }
    await put(`halaman/${id}.json`, JSON.stringify(data), { ...opsi, contentType: 'application/json' });
    return res.json(data);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Gagal nyimpen, coba lagi' });
  }
}
