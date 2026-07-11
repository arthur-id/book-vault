import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineArrowUturnLeft } from 'react-icons/hi2';
import api from '../services/api.js';

const statusStyles = {
  active: 'text-tertiary border-tertiary',
  returned: 'text-accent border-accent',
  late: 'text-secondary border-secondary',
  lost: 'text-text-muted border-text-muted',
  damaged: 'text-orange-500 border-orange-500',
};

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [history, setHistory] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [members, setMembers] = useState([]);
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState({ member_id: '', book_id: '', loan_date: '', due_date: '' });
  const [loading, setLoading] = useState(true);

  const fetchData = () => {
    setLoading(true);
    Promise.all([
      api.get('/loans'),
      api.get('/loans/history'),
    ])
      .then(([loansRes, histRes]) => {
        setLoans(loansRes.data.loans);
        setHistory(histRes.data.history);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openAddForm = async () => {
    try {
      const [memRes, bookRes] = await Promise.all([api.get('/members'), api.get('/books')]);
      setMembers(memRes.data.members);
      setBooks(bookRes.data.books);
    } catch (err) { console.error(err); }
    const today = new Date().toISOString().split('T')[0];
    setForm({ member_id: '', book_id: '', loan_date: today, due_date: '' });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/loans', form);
      setShowForm(false);
      toast.success('Peminjaman berhasil ditambahkan.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menambahkan peminjaman.');
    }
  };

  const handleReturn = async (id) => {
    if (!confirm('Konfirmasi pengembalian buku?')) return;
    try {
      await api.put(`/loans/${id}/return`);
      toast.success('Buku berhasil dikembalikan.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal memproses pengembalian.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus data peminjaman ini?')) return;
    try {
      await api.delete(`/loans/${id}`);
      toast.success('Peminjaman berhasil dihapus.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus peminjaman.');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 animate-slide-up">
        <h2 className="font-display font-bold text-2xl text-text-primary">
          <span className="text-primary">&gt;</span> MANAJEMEN PEMINJAMAN
        </h2>
        <button onClick={openAddForm}
          className="brutal-btn bg-primary text-base border-primary flex items-center gap-2 hover:bg-primary/90">
          <HiOutlinePlus className="text-lg" /> Add Loan
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-base/80 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="brutal-card w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-xl text-text-primary mb-6">TAMBAH PEMINJAMAN</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <select required value={form.member_id}
                onChange={(e) => setForm({ ...form, member_id: e.target.value })}
                className="brutal-input">
                <option value="">Pilih Anggota</option>
                {members.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
              </select>
              <select required value={form.book_id}
                onChange={(e) => setForm({ ...form, book_id: e.target.value })}
                className="brutal-input">
                <option value="">Pilih Buku</option>
                {books.filter(b => b.available_copies > 0).map((b) =>
                  <option key={b.book_id} value={b.book_id}>{b.title} (sisa {b.available_copies})</option>
                )}
              </select>
              <div>
                <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Tanggal Pinjam</label>
                <input type="date" required value={form.loan_date}
                  onChange={(e) => setForm({ ...form, loan_date: e.target.value })}
                  className="brutal-input" />
              </div>
              <div>
                <label className="block font-mono text-xs text-text-muted uppercase tracking-wider mb-2">Tanggal Kembali</label>
                <input type="date" required value={form.due_date}
                  onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                  className="brutal-input" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="brutal-btn bg-primary text-base border-primary flex-1">Simpan</button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="brutal-btn bg-surface text-text-muted border-border hover:text-text-primary">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Loans */}
      <div className="brutal-card p-0 overflow-hidden mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <div className="px-6 py-4 border-b-2 border-border">
          <h3 className="font-display font-bold text-base text-primary uppercase tracking-wider">
            &gt; Peminjaman Aktif
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="brutal-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Book</th>
                <th>Loan Date</th>
                <th>Due Date</th>
                <th className="text-center">Status</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted animate-pulse">MEMUAT DATA...</p>
                </td></tr>
              ) : loans.filter(l => l.status === 'active').length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted">TIDAK ADA PEMINJAMAN AKTIF</p>
                </td></tr>
              ) : loans.filter(l => l.status === 'active').map((loan) => (
                <tr key={loan.id} className="morph-card">
                  <td className="font-display font-medium text-text-primary">{loan.member_name}</td>
                  <td className="text-text-muted">{loan.book_title}</td>
                  <td className="font-mono text-text-muted text-xs">{new Date(loan.loan_date).toLocaleDateString('id')}</td>
                  <td className="font-mono text-text-muted text-xs">{new Date(loan.due_date).toLocaleDateString('id')}</td>
                  <td className="text-center">
                    <span className={`font-mono text-xs px-2 py-1 border ${statusStyles[loan.status]}`}>{loan.status}</span>
                  </td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => handleReturn(loan.id)}
                        className="w-8 h-8 flex items-center justify-center border border-accent text-accent hover:bg-accent hover:text-base transition-all duration-200">
                        <HiOutlineArrowUturnLeft />
                      </button>
                      <button onClick={() => handleDelete(loan.id)}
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

      {/* History */}
      <div className="brutal-card p-0 overflow-hidden animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="px-6 py-4 border-b-2 border-border">
          <h3 className="font-display font-bold text-base text-primary uppercase tracking-wider">
            &gt; Riwayat Peminjaman
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="brutal-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Book</th>
                <th>Loan Date</th>
                <th>Return Date</th>
                <th className="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted animate-pulse">MEMUAT DATA...</p>
                </td></tr>
              ) : history.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted">BELUM ADA RIWAYAT</p>
                </td></tr>
              ) : history.map((loan) => (
                <tr key={loan.id} className="morph-card">
                  <td className="font-display font-medium text-text-primary">{loan.member_name}</td>
                  <td className="text-text-muted">{loan.book_title}</td>
                  <td className="font-mono text-text-muted text-xs">{new Date(loan.loan_date).toLocaleDateString('id')}</td>
                  <td className="font-mono text-text-muted text-xs">{loan.return_date ? new Date(loan.return_date).toLocaleDateString('id') : '-'}</td>
                  <td className="text-center">
                    <span className={`font-mono text-xs px-2 py-1 border ${statusStyles[loan.status]}`}>{loan.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
