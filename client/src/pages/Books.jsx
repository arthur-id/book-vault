import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
import Bookshelf3D from '../components/Three/Bookshelf3D.jsx';
import api from '../services/api.js';

const categories = ['Fiction', 'Dystopian', 'Classic', 'Adventure', 'Romance', 'Fantasy'];

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState({ title: '', author: '', category: '', total_copies: 1 });
  const [loading, setLoading] = useState(true);
  const [show3D, setShow3D] = useState(false);

  const fetchBooks = () => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    api.get('/books', { params })
      .then(({ data }) => setBooks(data.books))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editBook) {
        await api.put(`/books/${editBook.book_id}`, form);
        toast.success('Buku berhasil diperbarui.');
      } else {
        await api.post('/books', form);
        toast.success('Buku berhasil ditambahkan.');
      }
      setShowForm(false);
      setEditBook(null);
      setForm({ title: '', author: '', category: '', total_copies: 1 });
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan buku.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus buku ini?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Buku berhasil dihapus.');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus buku.');
    }
  };

  const openEdit = (book) => {
    setEditBook(book);
    setForm({ title: book.title, author: book.author, category: book.category, total_copies: book.total_copies });
    setShowForm(true);
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 animate-slide-up">
        <h2 className="font-display font-bold text-2xl text-text-primary">
          <span className="text-primary">&gt;</span> MANAJEMEN BUKU
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setShow3D(!show3D)}
            className="brutal-btn bg-surface text-text-primary border-border hover:border-primary hover:text-primary"
          >
            {show3D ? 'Tampilan Tabel' : '3D Bookshelf'}
          </button>
          <button
            onClick={() => { setEditBook(null); setForm({ title: '', author: '', category: '', total_copies: 1 }); setShowForm(true); }}
            className="brutal-btn bg-primary text-base border-primary hover:bg-primary/90 flex items-center gap-2"
          >
            <HiOutlinePlus className="text-lg" /> Add Book
          </button>
        </div>
      </div>

      {show3D ? (
        <div className="brutal-card animate-slide-up">
          <Bookshelf3D books={books} />
        </div>
      ) : (
        <>
          {/* Search & Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex gap-2 flex-1">
              <div className="relative flex-1">
                <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="text" placeholder="Cari judul buku..." value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="brutal-input pl-12"
                  onKeyDown={(e) => e.key === 'Enter' && fetchBooks()}
                />
              </div>
              <button onClick={fetchBooks} className="brutal-btn bg-primary text-base border-primary px-6">Cari</button>
            </div>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setTimeout(fetchBooks, 100); }}
              className="brutal-input max-w-xs"
            >
              <option value="">Semua Kategori</option>
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Modal Form */}
          {showForm && (
            <div className="fixed inset-0 bg-base/80 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
              <div className="brutal-card w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
                <h3 className="font-display font-bold text-xl text-text-primary mb-6">
                  {editBook ? 'EDIT BUKU' : 'TAMBAH BUKU'}
                </h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input type="text" placeholder="Judul" required value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="brutal-input" />
                  <input type="text" placeholder="Penulis" required value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="brutal-input" />
                  <input type="text" placeholder="Kategori" required value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="brutal-input" />
                  <input type="number" placeholder="Jumlah Copy" value={form.total_copies}
                    onChange={(e) => setForm({ ...form, total_copies: parseInt(e.target.value) || 1 })}
                    className="brutal-input" />
                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="brutal-btn bg-primary text-base border-primary flex-1">
                      {editBook ? 'Update' : 'Simpan'}
                    </button>
                    <button type="button" onClick={() => setShowForm(false)}
                      className="brutal-btn bg-surface text-text-muted border-border hover:text-text-primary">
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Table */}
          <div className="brutal-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <div className="overflow-x-auto">
              <table className="brutal-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Category</th>
                    <th className="text-center">Tersedia</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-12">
                      <p className="font-mono text-sm text-text-muted animate-pulse">MEMUAT DATA...</p>
                    </td></tr>
                  ) : books.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12">
                      <p className="font-mono text-sm text-text-muted">TIDAK ADA DATA BUKU</p>
                    </td></tr>
                  ) : books.map((book, i) => (
                    <tr key={book.book_id} className="morph-card">
                      <td className="font-mono text-text-muted">{book.book_id}</td>
                      <td className="font-display font-medium text-text-primary">{book.title}</td>
                      <td className="text-text-muted">{book.author}</td>
                      <td>
                        <span className="font-mono text-xs text-primary border border-primary px-2 py-1">
                          {book.category}
                        </span>
                      </td>
                      <td className="text-center">
                        <span className={`font-mono text-xs px-2 py-1 border ${
                          book.available_copies > 0
                            ? 'text-accent border-accent'
                            : 'text-secondary border-secondary'
                        }`}>
                          {book.available_copies > 0 ? `${book.available_copies}/${book.total_copies}` : 'HABIS'}
                        </span>
                      </td>
                      <td className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => openEdit(book)}
                            className="w-8 h-8 flex items-center justify-center border border-tertiary text-tertiary hover:bg-tertiary hover:text-base transition-all duration-200">
                            <HiOutlinePencilSquare />
                          </button>
                          <button onClick={() => handleDelete(book.book_id)}
                            className="w-8 h-8 flex items-center justify-center border border-secondary text-secondary hover:bg-secondary hover:text-base transition-all duration-200">
                            <HiOutlineTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
