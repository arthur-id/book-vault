import supabase from '../config/supabase.js';

export const getAll = async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = supabase.from('books').select('*');

    if (search) {
      query = query.ilike('title', `%${search}%`);
    }
    if (category && category !== 'All Category') {
      query = query.eq('category', category);
    }

    const { data: books, error } = await query.order('book_id', { ascending: false });
    if (error) throw error;

    res.json({ books });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Gagal mengambil data buku.' });
  }
};

export const getById = async (req, res) => {
  try {
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .eq('book_id', req.params.id)
      .single();

    if (!book) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }

    res.json({ book });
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
    const { data, error } = await supabase
      .from('books')
      .insert({
        title,
        author,
        category,
        isbn: isbn || null,
        published_year: published_year || null,
        total_copies: available_copies,
        available_copies,
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({ message: 'Buku berhasil ditambahkan.', book_id: data.book_id });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Gagal menambahkan buku.' });
  }
};

export const update = async (req, res) => {
  try {
    const { title, author, category, isbn, published_year, total_copies, available_copies } = req.body;
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabase
      .from('books')
      .select('*')
      .eq('book_id', id)
      .single();

    if (!existing) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }

    const { error } = await supabase
      .from('books')
      .update({
        title: title || existing.title,
        author: author || existing.author,
        category: category || existing.category,
        isbn: isbn !== undefined ? isbn : existing.isbn,
        published_year: published_year !== undefined ? published_year : existing.published_year,
        total_copies: total_copies || existing.total_copies,
        available_copies: available_copies !== undefined ? available_copies : existing.available_copies,
      })
      .eq('book_id', id);

    if (error) throw error;

    res.json({ message: 'Buku berhasil diperbarui.' });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Gagal memperbarui buku.' });
  }
};

export const remove = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('books')
      .delete()
      .eq('book_id', req.params.id)
      .select();

    if (error) throw error;
    if (data.length === 0) {
      return res.status(404).json({ message: 'Buku tidak ditemukan.' });
    }

    res.json({ message: 'Buku berhasil dihapus.' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Gagal menghapus buku.' });
  }
};
