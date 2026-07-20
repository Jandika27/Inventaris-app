const prisma = require('../../lib/prisma');
const { verifyToken } = require('../../lib/auth');

module.exports = async function handler(req, res) {
  const userId = verifyToken(req);
  if (!userId) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak valid.' });
  }

  const { id } = req.query;
  const itemId = parseInt(id);

  // PUT — Update item
  if (req.method === 'PUT') {
    try {
      const existingItem = await prisma.inventarisItem.findFirst({
        where: { id: itemId, userId }
      });

      if (!existingItem) {
        return res.status(404).json({ message: 'Barang tidak ditemukan.' });
      }

      const { namaBarang, kategori, jumlah, satuan, lokasi, keterangan } = req.body;

      const item = await prisma.inventarisItem.update({
        where: { id: itemId },
        data: {
          namaBarang,
          kategori,
          jumlah: parseInt(jumlah),
          satuan,
          lokasi,
          keterangan: keterangan || null
        }
      });

      return res.json({ message: 'Barang berhasil diperbarui!', item });
    } catch (error) {
      console.error('Update item error:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
  }

  // DELETE — Hapus item
  if (req.method === 'DELETE') {
    try {
      const existingItem = await prisma.inventarisItem.findFirst({
        where: { id: itemId, userId }
      });

      if (!existingItem) {
        return res.status(404).json({ message: 'Barang tidak ditemukan.' });
      }

      await prisma.inventarisItem.delete({
        where: { id: itemId }
      });

      return res.json({ message: 'Barang berhasil dihapus!' });
    } catch (error) {
      console.error('Delete item error:', error);
      return res.status(500).json({ message: 'Terjadi kesalahan server.' });
    }
  }

  return res.status(405).json({ message: 'Method tidak diizinkan.' });
};
