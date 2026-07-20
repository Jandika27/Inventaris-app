const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get All Items (milik user yang login)
const getAll = async (req, res) => {
  try {
    const items = await prisma.inventarisItem.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' }
    });

    res.json(items);
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// Create Item
const create = async (req, res) => {
  try {
    const { namaBarang, kategori, jumlah, satuan, lokasi, keterangan } = req.body;

    // Validasi input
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
        userId: req.userId
      }
    });

    res.status(201).json({ message: 'Barang berhasil ditambahkan!', item });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// Update Item
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { namaBarang, kategori, jumlah, satuan, lokasi, keterangan } = req.body;

    // Cek kepemilikan
    const existingItem = await prisma.inventarisItem.findFirst({
      where: { id: parseInt(id), userId: req.userId }
    });

    if (!existingItem) {
      return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    }

    const item = await prisma.inventarisItem.update({
      where: { id: parseInt(id) },
      data: {
        namaBarang,
        kategori,
        jumlah: parseInt(jumlah),
        satuan,
        lokasi,
        keterangan: keterangan || null
      }
    });

    res.json({ message: 'Barang berhasil diperbarui!', item });
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

// Delete Item
const remove = async (req, res) => {
  try {
    const { id } = req.params;

    // Cek kepemilikan
    const existingItem = await prisma.inventarisItem.findFirst({
      where: { id: parseInt(id), userId: req.userId }
    });

    if (!existingItem) {
      return res.status(404).json({ message: 'Barang tidak ditemukan.' });
    }

    await prisma.inventarisItem.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: 'Barang berhasil dihapus!' });
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};

module.exports = { getAll, create, update, remove };
