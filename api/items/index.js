const prisma = require('../../lib/prisma');
const { verifyToken } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  const userId = verifyToken(req);
  if (!userId) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak valid.' });
  }

  // GET — Ambil semua item
  if (req.method === 'GET') {
    try {
      const items = await prisma.inventarisItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
      return res.json(items);
    } catch (error) {
      console.error('Get items error:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
  }

  // POST — Tambah item baru
  if (req.method === 'POST') {
    try {
      const { namaBarang, kategori, jumlah, satuan, lokasi, keterangan } = req.body;

      if (!namaBarang || !kategori || !jumlah || !satuan || !lokasi) {
        return res.status(400).json({ message: 'Semua field wajib diisi (kecuali keterangan).' });
      }

      const item = await prisma.inventarisItem.create({
        data: {
          namaBarang,
          kategori,
          jumlah: parseInt(jumlah),
          satuan,
          lokasi,
          keterangan: keterangan || null,
          userId
        }
      });

      return res.status(201).json({ message: 'Barang berhasil ditambahkan!', item });
    } catch (error) {
      console.error('Create item error:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
  }

  return res.status(405).json({ message: 'Method tidak diizinkan.' });
};
