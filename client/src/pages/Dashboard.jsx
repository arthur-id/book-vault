import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HiOutlineBookOpen, HiOutlineUserGroup, HiOutlineCalendarDays, HiOutlineExclamationCircle, HiOutlineArrowRight } from 'react-icons/hi2';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

const cardConfig = [
  { key: 'totalBooks', label: 'Total Buku', icon: HiOutlineBookOpen, color: '#f59e0b', changeKey: 'totalBooksChange' },
  { key: 'totalMembers', label: 'Total Anggota', icon: HiOutlineUserGroup, color: '#3b82f6', changeKey: 'totalMembersChange' },
  { key: 'activeLoans', label: 'Peminjaman Aktif', icon: HiOutlineCalendarDays, color: '#10b981', changeKey: 'activeLoansChange' },
  { key: 'lateReturns', label: 'Keterlambatan', icon: HiOutlineExclamationCircle, color: '#ef4444', changeKey: 'lateReturnsChange' },
];

function BrutalCard({ icon: Icon, label, value, change, color, index }) {
  return (
    <div
      className="brutal-card brutal-card-hover morph-card animate-slide-up"
      style={{ animationDelay: `${index * 0.1}s` }}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 flex items-center justify-center border-2 border-border" style={{ borderColor: color }}>
          <Icon className="text-xl" style={{ color }} />
        </div>
        <span className={`font-mono text-sm font-bold px-2 py-1 border ${change >= 0 ? 'text-accent border-accent' : 'text-secondary border-secondary'}`}>
          {change >= 0 ? '+' : ''}{change}%
        </span>
      </div>
      <p className="font-display font-bold text-4xl text-text-primary mb-1">{value.toLocaleString()}</p>
      <p className="font-mono text-xs text-text-muted uppercase tracking-wider">{label}</p>
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface border-2 border-primary p-4">
        <p className="font-mono text-xs text-primary mb-2">{label}</p>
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

export default function Dashboard() {
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [recentLoans, setRecentLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/stats'),
      api.get('/dashboard/chart'),
      api.get('/loans'),
    ])
      .then(([statsRes, chartRes, loansRes]) => {
        setStats(statsRes.data);
        setChartData(chartRes.data.chartData || []);
        setRecentLoans((loansRes.data.loans || []).slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent animate-spin mx-auto mb-4"></div>
          <p className="font-mono text-sm text-text-muted animate-pulse">LOADING DATA...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        {cardConfig.map(({ key, label, icon, color, changeKey }, i) => (
          <BrutalCard
            key={key}
            icon={icon}
            label={label}
            value={stats?.[key] || 0}
            change={stats?.[changeKey] || 0}
            color={color}
            index={i}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 brutal-card animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <h3 className="font-display font-bold text-lg text-text-primary mb-6 flex items-center gap-3">
            <span className="w-2 h-2 bg-primary inline-block"></span>
            STATISTIK 30 HARI TERAKHIR
          </h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(v) => new Date(v).toLocaleDateString('id', { day: 'numeric', month: 'short' })}
                  fontSize={11}
                  tick={{ fill: '#888888', fontFamily: 'JetBrains Mono' }}
                />
                <YAxis fontSize={11} tick={{ fill: '#888888', fontFamily: 'JetBrains Mono' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total_loans" name="Peminjaman" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                <Bar dataKey="late_returns" name="Terlambat" fill="#ef4444" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] border-2 border-border">
              <p className="font-mono text-sm text-text-muted">BELUM ADA DATA</p>
            </div>
          )}
        </div>

        <div className="brutal-card animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <h3 className="font-display font-bold text-lg text-text-primary mb-4 flex items-center gap-3">
            <span className="w-2 h-2 bg-tertiary inline-block"></span>
            PEMINJAMAN TERBARU
          </h3>
          <div className="space-y-2">
            {recentLoans.length === 0 ? (
              <div className="flex items-center justify-center h-32 border-2 border-border">
                <p className="font-mono text-sm text-text-muted">BELUM ADA DATA</p>
              </div>
            ) : recentLoans.map((loan, i) => (
              <div key={loan.id || i} className="flex items-center justify-between p-3 border border-border hover:border-primary transition-colors">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm text-text-primary truncate">
                    <span className="text-primary font-bold">&gt;</span> {loan.book_title}
                  </p>
                  <p className="font-mono text-xs text-text-muted truncate">
                    {loan.member_name} — {new Date(loan.loan_date).toLocaleDateString('id')}
                  </p>
                </div>
                <span className={`font-mono text-xs px-2 py-1 border ml-3 shrink-0 ${
                  loan.status === 'active' ? 'text-accent border-accent' :
                  loan.status === 'late' ? 'text-secondary border-secondary' :
                  'text-text-muted border-border'
                }`}>
                  {loan.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
          <button
            onClick={() => navigate('/loans')}
            className="mt-4 w-full brutal-btn bg-surface text-text-primary border-border hover:border-primary hover:text-primary flex items-center justify-center gap-2"
          >
            Lihat Semua <HiOutlineArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
