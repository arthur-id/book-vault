import pool from '../config/database.js';

export const getAll = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = 'SELECT * FROM books WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND title LIKE ?';
      params.push(`%${search}%`);
    }
    if (category && category !== 'All Category') {
      query += ' AND category = ?';
      params.push(category);
    }

    query += ' ORDER BY book_id DESC';
    const [rows] = await pool.query(query, params);
    res.json({ books: rows });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Gagal mengambil data buku.' });
  }
};

export const getById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM books WHERE book_id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }
    res.json({ book: rows[0] });
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Gagal mengambil data buku.' });
  }
};

export const create = async (req, res) => {
  try {
    const { title, author, category, isbn, published_year, total_copies } = req.body;

    if (!title || !author || !category) {
      return res.status(400).json({ message: 'Judul, penulis, dan kategori harus diisi.' });
    }

    const available_copies = total_copies || 1;
    const [result] = await pool.query(
      'INSERT INTO books (title, author, category, isbn, published_year, total_copies, available_copies) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, author, category, isbn || null, published_year || null, available_copies, available_copies]
    );

    res.status(201).json({ message: 'Buku berhasil ditambahkan.', book_id: result.insertId });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Gagal menambahkan buku.' });
  }
};

export const update = async (req, res) => {
  try {
    const { title, author, category, isbn, published_year, total_copies, available_copies } = req.body;

    const [existing] = await pool.query('SELECT * FROM books WHERE book_id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }

    await pool.query(
      'UPDATE books SET title = ?, author = ?, category = ?, isbn = ?, published_year = ?, total_copies = ?, available_copies = ? WHERE book_id = ?',
      [
        title || existing[0].title,
        author || existing[0].author,
        category || existing[0].category,
        isbn !== undefined ? isbn : existing[0].isbn,
        published_year !== undefined ? published_year : existing[0].published_year,
        total_copies || existing[0].total_copies,
        available_copies !== undefined ? available_copies : existing[0].available_copies,
        req.params.id,
      ]
    );

    res.json({ message: 'Buku berhasil diperbarui.' });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Gagal memperbarui buku.' });
  }
};

export const remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM books WHERE book_id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }
    res.json({ message: 'Buku berhasil dihapus.' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Gagal menghapus buku.' });
  }
};
