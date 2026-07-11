import supabase from '../config/supabase.js';

export const getAll = async (req, res) => {
  try {
    const { status } = req.query;
    let query = supabase
      .from('loans')
      .select('*, members!inner(name), books!inner(title)');

    if (status) {
      query = query.eq('status', status);
    }

    const { data: loans, error } = await query.order('loan_date', { ascending: false });
    if (error) throw error;

    const mapped = loans.map(l => ({
      ...l,
      member_name: l.members?.name,
      book_title: l.books?.title,
      members: undefined,
      books: undefined,
    }));

    res.json({ loans: mapped });
  } catch (error) {
    console.error('Get loans error:', error);
    res.status(500).json({ message: 'Gagal mengambil data peminjaman.' });
  }
};

export const getHistory = async (req, res) => {
  try {
    const { data: loans, error } = await supabase
      .from('loans')
      .select('*, members!inner(name), books!inner(title)')
      .in('status', ['returned', 'late'])
      .order('return_date', { ascending: false });

    if (error) throw error;

    const mapped = loans.map(l => ({
      ...l,
      member_name: l.members?.name,
      book_title: l.books?.title,
      members: undefined,
      books: undefined,
    }));

    res.json({ history: mapped });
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

    const { data: book, error: bookError } = await supabase
      .from('books')
      .select('book_id, available_copies')
      .eq('book_id', book_id)
      .single();

    if (!book) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }
    if (book.available_copies < 1) {
      return res.status(400).json({ message: 'Stok buku tidak tersedia.' });
    }

    const { data: member } = await supabase
      .from('members')
      .select('id')
      .eq('id', member_id)
      .maybeSingle();

    if (!member) {
      return res.status(404).json({ message: 'Anggota tidak ditemukan.' });
    }

    const { error: updateError } = await supabase
      .from('books')
      .update({ available_copies: book.available_copies - 1 })
      .eq('book_id', book_id);

    if (updateError) throw updateError;

    const { data, error } = await supabase
      .from('loans')
      .insert({ member_id, book_id, loan_date, due_date, status: 'active' })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ message: 'Peminjaman berhasil.', loan_id: data.id });
  } catch (error) {
    console.error('Create loan error:', error);
    res.status(500).json({ message: 'Gagal menambahkan peminjaman.' });
  }
};

export const returnBook = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: loan, error: fetchError } = await supabase
      .from('loans')
      .select('*')
      .eq('id', id)
      .single();

    if (!loan) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan.' });
    }
    if (loan.status !== 'active') {
      return res.status(400).json({ message: 'Buku sudah dikembalikan.' });
    }

    const returnDate = new Date();
    const dueDate = new Date(loan.due_date);
    const status = returnDate > dueDate ? 'late' : 'returned';

    const { error: updateLoan } = await supabase
      .from('loans')
      .update({ status, return_date: returnDate.toISOString().split('T')[0] })
      .eq('id', id);

    if (updateLoan) throw updateLoan;

    const { data: book } = await supabase
      .from('books')
      .select('available_copies')
      .eq('book_id', loan.book_id)
      .single();

    const { error: updateBook } = await supabase
      .from('books')
      .update({ available_copies: book.available_copies + 1 })
      .eq('book_id', loan.book_id);

    if (updateBook) throw updateBook;

    res.json({ message: 'Buku berhasil dikembalikan.', status });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Gagal memproses pengembalian.' });
  }
};

export const remove = async (req, res) => {
  try {
    const { data: loan, error: fetchError } = await supabase
      .from('loans')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!loan) {
      return res.status(404).json({ message: 'Peminjaman tidak ditemukan.' });
    }

    if (loan.status === 'active') {
      const { data: book } = await supabase
        .from('books')
        .select('available_copies')
        .eq('book_id', loan.book_id)
        .single();

      await supabase
        .from('books')
        .update({ available_copies: book.available_copies + 1 })
        .eq('book_id', loan.book_id);
    }

    const { error } = await supabase
      .from('loans')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;

    res.json({ message: 'Peminjaman berhasil dihapus.' });
  } catch (error) {
    console.error('Delete loan error:', error);
    res.status(500).json({ message: 'Gagal menghapus peminjaman.' });
  }
};
