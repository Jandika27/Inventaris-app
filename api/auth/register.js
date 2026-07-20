const prisma = require('../../lib/prisma');
const bcrypt = require('bcryptjs');

module.exports = async function handler(req, res) {
  // Hanya terima POST
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method tidak diizinkan.' });
  }

  try {
    const { nama, username, password } = req.body;

    // Validasi input
    if (!nama || !username || !password) {
      return res.status(400).json({ message: 'Semua field wajib diisi.' });
    }

    // Cek username sudah ada
    const existingUser = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Username sudah digunakan.' });
    }

    // Hash password & simpan
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { nama, username, password: hashedPassword }
    });

    res.status(201).json({
      message: 'Registrasi berhasil!',
      user: { id: user.id, nama: user.nama, username: user.username }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server.' });
  }
};
