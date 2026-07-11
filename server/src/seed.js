import bcrypt from 'bcrypt';
import pool from './config/database.js';

async function seed() {
  try {
    console.log('Menjalankan seed database...');

    const hashedPassword = await bcrypt.hash('admin123', 12);

    // Truncate all tables (resets auto_increment)
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    await pool.query('TRUNCATE TABLE loans');
    await pool.query('TRUNCATE TABLE members');
    await pool.query('TRUNCATE TABLE books');
    await pool.query('TRUNCATE TABLE users');
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');

    await pool.query(
      'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
      ['admin', 'admin@library.com', hashedPassword, 'admin']
    );
    console.log('✓ Admin user created (admin@library.com / admin123)');

    const [bookResult] = await pool.query(
      'INSERT INTO books (title, author, category, total_copies, available_copies) VALUES ?',
      [[
        ['To Kill a Mockingbird', 'Harper Lee', 'Fiction', 5, 5],
        ['1984', 'George Orwell', 'Dystopian', 3, 3],
        ['Pride and Prejudice', 'Jane Austen', 'Romance', 4, 4],
        ['The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', 3, 3],
        ['The Hobbit', 'J.R.R. Tolkien', 'Adventure', 4, 4],
        ["Harry Potter and the Sorcerer's Stone", 'J.K. Rowling', 'Fantasy', 6, 6],
        ['The Catcher in the Rye', 'J.D. Salinger', 'Fiction', 3, 3],
        ['Brave New World', 'Aldous Huxley', 'Dystopian', 3, 3],
        ['The Lord of the Rings', 'J.R.R. Tolkien', 'Fantasy', 4, 4],
        ['Animal Farm', 'George Orwell', 'Dystopian', 3, 3],
      ]]
    );
    console.log(`✓ ${bookResult.affectedRows} sample books created`);

    const [memberResult] = await pool.query(
      'INSERT INTO members (name, email, phone, address) VALUES ?',
      [[
        ['John Doe', 'john@example.com', '081234567890', 'Jl. Merdeka No. 1, Jakarta'],
        ['Jane Smith', 'jane@example.com', '081234567891', 'Jl. Sudirman No. 2, Bandung'],
        ['Bob Johnson', 'bob@example.com', '081234567892', 'Jl. Thamrin No. 3, Surabaya'],
        ['Alice Williams', 'alice@example.com', '081234567893', 'Jl. Gatot Subroto No. 4, Jakarta'],
        ['Charlie Brown', 'charlie@example.com', '081234567894', 'Jl. Asia Afrika No. 5, Bandung'],
      ]]
    );
    console.log(`✓ ${memberResult.affectedRows} sample members created`);

    // Now with fresh truncate, IDs are 1-5 for members, 1-10 for books
    await pool.query(
      'INSERT INTO loans (member_id, book_id, loan_date, due_date, status) VALUES ?',
      [[
        [1, 1, '2026-06-01', '2026-06-15', 'active'],
        [2, 2, '2026-06-05', '2026-06-19', 'active'],
        [3, 3, '2026-05-20', '2026-06-03', 'returned'],
        [1, 4, '2026-05-15', '2026-05-29', 'returned'],
        [2, 5, '2026-05-10', '2026-05-24', 'late'],
        [4, 6, '2026-06-10', '2026-06-24', 'active'],
        [5, 7, '2026-06-12', '2026-06-26', 'active'],
        [3, 8, '2026-04-01', '2026-04-15', 'returned'],
        [1, 9, '2026-03-15', '2026-03-29', 'returned'],
        [4, 10, '2026-05-01', '2026-05-15', 'late'],
      ]]
    );
    console.log('✓ 10 sample loans created');

    console.log('\n✓ Seed database selesai!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
