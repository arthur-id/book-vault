import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineMagnifyingGlass, HiOutlinePlus, HiOutlinePencilSquare, HiOutlineTrash } from 'react-icons/hi2';
import api from '../services/api.js';

export default function Members() {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [loading, setLoading] = useState(true);

  const fetchMembers = (s) => {
    setLoading(true);
    const params = {};
    if (s || search) params.search = s || search;
    api.get('/members', { params })
      .then(({ data }) => setMembers(data.members))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editMember) {
        await api.put(`/members/${editMember.id}`, form);
        toast.success('Anggota berhasil diperbarui.');
      } else {
        await api.post('/members', form);
        toast.success('Anggota berhasil ditambahkan.');
      }
      setShowForm(false);
      setEditMember(null);
      setForm({ name: '', email: '', phone: '', address: '' });
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan anggota.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus anggota ini?')) return;
    try {
      await api.delete(`/members/${id}`);
      toast.success('Anggota berhasil dihapus.');
      fetchMembers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus anggota.');
    }
  };

  const openEdit = (member) => {
    setEditMember(member);
    setForm({ name: member.name, email: member.email, phone: member.phone || '', address: member.address || '' });
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6 animate-slide-up">
        <h2 className="font-display font-bold text-2xl text-text-primary">
          <span className="text-primary">&gt;</span> MANAJEMEN ANGGOTA
        </h2>
        <button
          onClick={() => { setEditMember(null); setForm({ name: '', email: '', phone: '', address: '' }); setShowForm(true); }}
          className="brutal-btn bg-primary text-base border-primary flex items-center gap-2 hover:bg-primary/90"
        >
          <HiOutlinePlus className="text-lg" /> Add Member
        </button>
      </div>

      <div className="relative max-w-md mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <HiOutlineMagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          type="text" placeholder="Cari anggota..." value={search}
          onChange={(e) => { setSearch(e.target.value); fetchMembers(e.target.value); }}
          className="brutal-input pl-12"
        />
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-base/80 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="brutal-card w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-xl text-text-primary mb-6">
              {editMember ? 'EDIT ANGGOTA' : 'TAMBAH ANGGOTA'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="text" placeholder="Nama" required value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="brutal-input" />
              <input type="email" placeholder="Email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="brutal-input" />
              <input type="text" placeholder="Telepon" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="brutal-input" />
              <textarea placeholder="Alamat" value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="brutal-input resize-none" rows={3} />
              <div className="flex gap-3 pt-2">
                <button type="submit" className="brutal-btn bg-primary text-base border-primary flex-1">
                  {editMember ? 'Update' : 'Simpan'}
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
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th className="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted animate-pulse">MEMUAT DATA...</p>
                </td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12">
                  <p className="font-mono text-sm text-text-muted">TIDAK ADA DATA ANGGOTA</p>
                </td></tr>
              ) : members.map((member, i) => (
                <tr key={member.id} className="morph-card">
                  <td className="font-mono text-text-muted">{member.id}</td>
                  <td className="font-display font-medium text-text-primary">{member.name}</td>
                  <td className="text-text-muted">{member.email}</td>
                  <td className="text-text-muted font-mono">{member.phone || '-'}</td>
                  <td className="text-text-muted max-w-[200px] truncate">{member.address || '-'}</td>
                  <td className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(member)}
                        className="w-8 h-8 flex items-center justify-center border border-tertiary text-tertiary hover:bg-tertiary hover:text-base transition-all duration-200">
                        <HiOutlinePencilSquare />
                      </button>
                      <button onClick={() => handleDelete(member.id)}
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
    </div>
  );
}
