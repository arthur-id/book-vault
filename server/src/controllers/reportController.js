import supabase from '../config/supabase.js';

export const mostBorrowed = async (req, res) => {
  try {
    const { data: loans, error } = await supabase
      .from('loans')
      .select('book_id, books!inner(book_id, title, author, category)');

    if (error) throw error;

    const count = {};
    for (const loan of loans) {
      const b = loan.books;
      if (!count[b.book_id]) {
        count[b.book_id] = { book_id: b.book_id, title: b.title, author: b.author, category: b.category, borrow_count: 0 };
      }
      count[b.book_id].borrow_count++;
    }

    const data = Object.values(count)
      .sort((a, b) => b.borrow_count - a.borrow_count)
      .slice(0, 10);

    res.json({ data });
  } catch (error) {
    console.error('Most borrowed error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const activeMembers = async (req, res) => {
  try {
    const { data: loans, error } = await supabase
      .from('loans')
      .select('member_id, members!inner(id, name, email)');

    if (error) throw error;

    const count = {};
    for (const loan of loans) {
      const m = loan.members;
      if (!count[m.id]) {
        count[m.id] = { id: m.id, name: m.name, email: m.email, borrow_count: 0 };
      }
      count[m.id].borrow_count++;
    }

    const data = Object.values(count)
      .sort((a, b) => b.borrow_count - a.borrow_count)
      .slice(0, 10);

    res.json({ data });
  } catch (error) {
    console.error('Active members error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const booksByCategory = async (req, res) => {
  try {
    const { data: books, error } = await supabase
      .from('books')
      .select('category');

    if (error) throw error;

    const count = {};
    for (const b of books) {
      count[b.category] = (count[b.category] || 0) + 1;
    }

    const data = Object.entries(count)
      .map(([category, total_count]) => ({ category, total_count }))
      .sort((a, b) => b.total_count - a.total_count);

    res.json({ data });
  } catch (error) {
    console.error('Books by category error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};

export const lostDamaged = async (req, res) => {
  try {
    const { data: loans, error } = await supabase
      .from('loans')
      .select('id, status, return_date, books!inner(title, author)')
      .in('status', ['lost', 'damaged'])
      .order('id', { ascending: false });

    if (error) throw error;

    const data = loans.map(l => ({
      id: l.id,
      book_title: l.books?.title,
      author: l.books?.author,
      status: l.status,
      details: l.return_date,
    }));

    res.json({ data });
  } catch (error) {
    console.error('Lost damaged error:', error);
    res.status(500).json({ message: 'Gagal mengambil data.' });
  }
};
