import pool from '../config/database.js';

export const mostBorrowed = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT b.book_id, b.title, b.author, b.category, COUNT(l.id) AS borrow_count
      FROM books b
      JOIN loans l ON b.book_id = l.book_id
      GROUP BY b.book_id
      ORDER BY borrow_count DESC
      LIMIT 10
    `);
    res.json({ data: rows });
  } catch (error) {
    console.error('Most borrowed error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const activeMembers = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.id, m.name, m.email, COUNT(l.id) AS borrow_count
      FROM members m
      JOIN loans l ON m.id = l.member_id
      GROUP BY m.id
      ORDER BY borrow_count DESC
      LIMIT 10
    `);
    res.json({ data: rows });
  } catch (error) {
    console.error('Active members error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const booksByCategory = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT category, COUNT(*) AS total_count
      FROM books
      GROUP BY category
      ORDER BY total_count DESC
    `);
    res.json({ data: rows });
  } catch (error) {
    console.error('Books by category error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const lostDamaged = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT l.id, b.title AS book_title, b.author, l.status, l.return_date AS details
      FROM loans l
      JOIN books b ON l.book_id = b.book_id
      WHERE l.status IN ('lost', 'damaged')
      ORDER BY l.id DESC
    `);
    res.json({ data: rows });
  } catch (error) {
    console.error('Lost damaged error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};
