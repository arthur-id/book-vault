import bcrypt from 'bcrypt';
import supabase from './config/supabase.js';

async function seed() {
  try {
    console.log('Menjalankan seed database...');

    const hashedPassword = await bcrypt.hash('admin123', 12);

    // Delete existing data (order matters for FK)
    await supabase.from('loans').delete().neq('id', 0);
    await supabase.from('members').delete().neq('id', 0);
    await supabase.from('books').delete().neq('book_id', 0);
    await supabase.from('users').delete().neq('id', 0);

    await supabase.from('users').insert({
      username: 'admin',
      email: 'admin@library.com',
      password: hashedPassword,
      role: 'admin',
    });
    console.log('✓ Admin user created (admin@library.com / admin123)');

    const books = [
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', total_copies: 5, available_copies: 5 },
      { title: '1984', author: 'George Orwell', category: 'Dystopian', total_copies: 3, available_copies: 3 },
      { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Romance', total_copies: 4, available_copies: 4 },
      { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Classic', total_copies: 3, available_copies: 3 },
      { title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Adventure', total_copies: 4, available_copies: 4 },
      { title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling', category: 'Fantasy', total_copies: 6, available_copies: 6 },
      { title: 'The Catcher in the Rye', author: 'J.D. Salinger', category: 'Fiction', total_copies: 3, available_copies: 3 },
      { title: 'Brave New World', author: 'Aldous Huxley', category: 'Dystopian', total_copies: 3, available_copies: 3 },
      { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', category: 'Fantasy', total_copies: 4, available_copies: 4 },
      { title: 'Animal Farm', author: 'George Orwell', category: 'Dystopian', total_copies: 3, available_copies: 3 },
    ];

    const { data: bookData, error: bookError } = await supabase
      .from('books')
      .insert(books)
      .select();

    if (bookError) throw bookError;
    console.log(`✓ ${bookData.length} sample books created`);

    const members = [
      { name: 'John Doe', email: 'john@example.com', phone: '081234567890', address: 'Jl. Merdeka No. 1, Jakarta' },
      { name: 'Jane Smith', email: 'jane@example.com', phone: '081234567891', address: 'Jl. Sudirman No. 2, Bandung' },
      { name: 'Bob Johnson', email: 'bob@example.com', phone: '081234567892', address: 'Jl. Thamrin No. 3, Surabaya' },
      { name: 'Alice Williams', email: 'alice@example.com', phone: '081234567893', address: 'Jl. Gatot Subroto No. 4, Jakarta' },
      { name: 'Charlie Brown', email: 'charlie@example.com', phone: '081234567894', address: 'Jl. Asia Afrika No. 5, Bandung' },
    ];

    const { data: memberData, error: memberError } = await supabase
      .from('members')
      .insert(members)
      .select();

    if (memberError) throw memberError;
    console.log(`✓ ${memberData.length} sample members created`);

    // bookData IDs are sequential starting from the first inserted
    // memberData IDs are sequential starting from the first inserted
    const loans = [
      { member_id: memberData[0].id, book_id: bookData[0].book_id, loan_date: '2026-06-01', due_date: '2026-06-15', status: 'active' },
      { member_id: memberData[1].id, book_id: bookData[1].book_id, loan_date: '2026-06-05', due_date: '2026-06-19', status: 'active' },
      { member_id: memberData[2].id, book_id: bookData[2].book_id, loan_date: '2026-05-20', due_date: '2026-06-03', status: 'returned', return_date: '2026-06-02' },
      { member_id: memberData[0].id, book_id: bookData[3].book_id, loan_date: '2026-05-15', due_date: '2026-05-29', status: 'returned', return_date: '2026-05-28' },
      { member_id: memberData[1].id, book_id: bookData[4].book_id, loan_date: '2026-05-10', due_date: '2026-05-24', status: 'late', return_date: '2026-05-26' },
      { member_id: memberData[3].id, book_id: bookData[5].book_id, loan_date: '2026-06-10', due_date: '2026-06-24', status: 'active' },
      { member_id: memberData[4].id, book_id: bookData[6].book_id, loan_date: '2026-06-12', due_date: '2026-06-26', status: 'active' },
      { member_id: memberData[2].id, book_id: bookData[7].book_id, loan_date: '2026-04-01', due_date: '2026-04-15', status: 'returned', return_date: '2026-04-14' },
      { member_id: memberData[0].id, book_id: bookData[8].book_id, loan_date: '2026-03-15', due_date: '2026-03-29', status: 'returned', return_date: '2026-03-28' },
      { member_id: memberData[3].id, book_id: bookData[9].book_id, loan_date: '2026-05-01', due_date: '2026-05-15', status: 'late', return_date: '2026-05-17' },
    ];

    const { error: loanError } = await supabase.from('loans').insert(loans);
    if (loanError) throw loanError;
    console.log('✓ 10 sample loans created');

    console.log('\n✓ Seed database selesai!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
