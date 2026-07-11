import pool from '../config/database.js';

export const getAll = async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM members WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR address LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY id DESC';
    const [rows] = await pool.query(query, params);
    res.json({ members: rows });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ message: 'Gagal mengambil data anggota.' });
  }
};

export const getById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM members WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }
    res.json({ member: rows[0] });
  } catch (error) {
    console.error('Get member error:', error);
    res.status(500).json({ message: 'Gagal mengambil data anggota.' });
  }
};

export const create = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Nama dan email harus diisi.' });
    }

    const [existing] = await pool.query('SELECT id FROM members WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email sudah terdaftar sebagai anggota.' });
    }

    const [result] = await pool.query(
      'INSERT INTO members (name, email, phone, address) VALUES (?, ?, ?, ?)',
      [name, email, phone || null, address || null]
    );

    res.status(201).json({ message: 'Anggota berhasil ditambahkan.', id: result.insertId });
  } catch (error) {
    console.error('Create member error:', error);
    res.status(500).json({ message: 'Gagal menambahkan anggota.' });
  }
};

export const update = async (req, res) => {
  try {
    const { name, email, phone, address } = req.body;

    const [existing] = await pool.query('SELECT * FROM members WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    await pool.query(
      'UPDATE members SET name = ?, email = ?, phone = ?, address = ? WHERE id = ?',
      [
        name || existing[0].name,
        email || existing[0].email,
        phone !== undefined ? phone : existing[0].phone,
        address !== undefined ? address : existing[0].address,
        req.params.id,
      ]
    );

    res.json({ message: 'Anggota berhasil diperbarui.' });
  } catch (error) {
    console.error('Update member error:', error);
    res.status(500).json({ message: 'Gagal memperbarui anggota.' });
  }
};

export const remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM members WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }
    res.json({ message: 'Anggota berhasil dihapus.' });
  } catch (error) {
    console.error('Delete member error:', error);
    res.status(500).json({ message: 'Gagal menghapus anggota.' });
  }
};
