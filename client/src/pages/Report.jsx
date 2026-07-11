import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api.js';

const COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#f97316', '#06b6d4'];

const sections = [
  { key: 'most-borrowed', label: 'Buku Paling Sering Dipinjam', cols: ['book_id', 'title', 'author', 'borrow_count'] },
  { key: 'active-members', label: 'Anggota Paling Aktif', cols: ['id', 'name', 'email', 'borrow_count'] },
  { key: 'books-by-category', label: 'Total Buku Per Kategori', cols: ['category', 'total_count'] },
  { key: 'lost-damaged', label: 'Buku Hilang & Rusak', cols: ['id', 'book_title', 'author', 'status', 'details'] },
];

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border-2 border-primary p-3">
        <p className="font-mono text-xs text-primary mb-1">{label}</p>
        {payload.map((entry, i) => (
          <p key={i} className="font-mono text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

export default function Report() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all(
      sections.map((s) => api.get(`/reports/${s.key}`).then((r) => [s.key, r.data.data]))
    )
      .then((results) => setData(Object.fromEntries(results)))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-sm text-text-muted animate-pulse">MEMUAT LAPORAN...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display font-bold text-2xl text-text-primary mb-6 animate-slide-up">
        <span className="text-primary">&gt;</span> LAPORAN PERPUSTAKAAN
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map((section, sectionIdx) => {
          const rows = data[section.key] || [];
          return (
            <div key={section.key} className="brutal-card animate-slide-up" style={{ animationDelay: `${sectionIdx * 0.1}s` }}>
              <h3 className="font-display font-bold text-base text-primary uppercase tracking-wider mb-4">
                &gt; {section.label}
              </h3>

              {section.key === 'books-by-category' && rows.length > 0 && (
                <div className="mb-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={rows} dataKey="total_count" nameKey="category" cx="50%" cy="50%" outerRadius={70} label={({ category }) => category}>
                        {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {section.key === 'most-borrowed' && rows.length > 0 && (
                <div className="mb-4 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={rows.slice(0, 5)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                      <XAxis type="number" tick={{ fill: '#888888', fontFamily: 'JetBrains Mono', fontSize: 11 }} />
                      <YAxis dataKey="title" type="category" width={130} tick={{ fill: '#fafafa', fontFamily: 'JetBrains Mono', fontSize: 10 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="borrow_count" fill="#f59e0b" radius={[0, 2, 2, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="brutal-table">
                  <thead>
                    <tr>
                      {section.cols.map((col) => (
                        <th key={col} className="uppercase text-xs">{col.replace(/_/g, ' ')}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.length === 0 ? (
                      <tr><td colSpan={section.cols.length} className="text-center py-8">
                        <p className="font-mono text-sm text-text-muted">TIDAK ADA DATA</p>
                      </td></tr>
                    ) : rows.map((row, i) => (
                      <tr key={i} className="morph-card">
                        {section.cols.map((col) => (
                          <td key={col} className="text-text-muted text-xs">{row[col] ?? '-'}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
