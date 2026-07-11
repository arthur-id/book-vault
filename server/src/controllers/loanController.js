import pool from '../config/database.js';

export const getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT l.*, m.name AS member_name, b.title AS book_title
      FROM loans l
      JOIN members m ON l.member_id = m.id
      JOIN books b ON l.book_id = b.book_id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND l.status = ?';
      params.push(status);
    }

    query += ' ORDER BY l.loan_date DESC';
    const [rows] = await pool.query(query, params);
    res.json({ loans: rows });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ message: 'Gagal mengambil data peminjaman.' });
  }
};

export const getHistory = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT l.*, m.name AS member_name, b.title AS book_title
      FROM loans l
      JOIN members m ON l.member_id = m.id
      JOIN books b ON l.book_id = b.book_id
      WHERE l.status IN ('returned', 'late')
      ORDER BY l.return_date DESC
    `);
    res.json({ history: rows });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Gagal mengambil riwayat peminjaman.' });
  }
};

export const create = async (req, res) => {
  try {
    const { member_id, book_id, loan_date, due_date } = req.body;

    if (!member_id || !book_id || !loan_date || !due_date) {
      return res.status(400).json({ message: 'Semua field harus diisi.' });
    }

    const [book] = await pool.query('SELECT available_copies FROM books WHERE book_id = ?', [book_id]);
    if (book.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }
    if (book[0].available_copies < 1) {
      return res.status(400).json({ message: 'Stok buku tidak tersedia.' });
    }

    const [member] = await pool.query('SELECT id FROM members WHERE id = ?', [member_id]);
    if (member.length === 0) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    await pool.query('UPDATE books SET available_copies = available_copies - 1 WHERE book_id = ?', [book_id]);

    const [result] = await pool.query(
      'INSERT INTO loans (member_id, book_id, loan_date, due_date, status) VALUES (?, ?, ?, ?, ?)',
      [member_id, book_id, loan_date, due_date, 'active']
    );

    res.status(201).json({ message: 'Peminjaman berhasil.', loan_id: result.insertId });
  } catch (error) {
    console.error('Create loan error:', error);
    res.status(500).json({ message: 'Gagal menambahkan peminjaman.' });
  }
};

export const returnBook = async (req, res) => {
  try {
    const { id } = req.params;

    const [loan] = await pool.query('SELECT * FROM loans WHERE id = ?', [id]);
    if (loan.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan.' });
    }
    if (loan[0].status !== 'active') {
      return res.status(400).json({ message: 'Buku sudah dikembalikan.' });
    }

    const returnDate = new Date();
    const dueDate = new Date(loan[0].due_date);
    const status = returnDate > dueDate ? 'late' : 'returned';

    await pool.query(
      'UPDATE loans SET status = ?, return_date = ? WHERE id = ?',
      [status, returnDate, id]
    );

    await pool.query('UPDATE books SET available_copies = available_copies + 1 WHERE book_id = ?', [loan[0].book_id]);

    res.json({ message: 'Buku berhasil dikembalikan.', status });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Gagal memproses pengembalian.' });
  }
};

export const remove = async (req, res) => {
  try {
    const [loan] = await pool.query('SELECT * FROM loans WHERE id = ?', [req.params.id]);
    if (loan.length === 0) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan.' });
    }

    if (loan[0].status === 'active') {
      await pool.query('UPDATE books SET available_copies = available_copies + 1 WHERE book_id = ?', [loan[0].book_id]);
    }

    await pool.query('DELETE FROM loans WHERE id = ?', [req.params.id]);
    res.json({ message: 'Peminjaman berhasil dihapus.' });
  } catch (error) {
    console.error('Delete loan error:', error);
    res.status(500).json({ message: 'Gagal menghapus peminjaman.' });
  }
};
