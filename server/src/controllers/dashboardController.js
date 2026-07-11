import pool from '../config/database.js';

export const getStats = async (req, res) => {
  try {
    const [[{ totalBooks }]] = await pool.query('SELECT COUNT(*) AS totalBooks FROM books');
    const [[{ totalMembers }]] = await pool.query('SELECT COUNT(*) AS totalMembers FROM members');
    const [[{ activeLoans }]] = await pool.query("SELECT COUNT(*) AS activeLoans FROM loans WHERE status = 'active'");
    const [[{ lateReturns }]] = await pool.query("SELECT COUNT(*) AS lateReturns FROM loans WHERE status = 'late'");

    const [[{ prevBooks }]] = await pool.query('SELECT COUNT(*) AS prevBooks FROM books WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)');
    const [[{ prevMembers }]] = await pool.query('SELECT COUNT(*) AS prevMembers FROM members WHERE join_date < DATE_SUB(NOW(), INTERVAL 30 DAY)');
    const [[{ prevLoans }]] = await pool.query("SELECT COUNT(*) AS prevLoans FROM loans WHERE status = 'active' AND loan_date < DATE_SUB(NOW(), INTERVAL 30 DAY)");
    const [[{ prevLate }]] = await pool.query("SELECT COUNT(*) AS prevLate FROM loans WHERE status = 'late' AND loan_date < DATE_SUB(NOW(), INTERVAL 30 DAY)");

    const calcChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    res.json({
      totalBooks,
      totalBooksChange: calcChange(totalBooks, prevBooks),
      totalMembers,
      totalMembersChange: calcChange(totalMembers, prevMembers),
      activeLoans,
      activeLoansChange: calcChange(activeLoans, prevLoans),
      lateReturns,
      lateReturnsChange: calcChange(lateReturns, prevLate),
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Gagal mengambil statistik dashboard.' });
  }
};

export const getChart = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        DATE(loan_date) AS date,
        COUNT(*) AS total_loans,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late_returns,
        COUNT(DISTINCT book_id) AS unique_books,
        COUNT(DISTINCT member_id) AS unique_members
      FROM loans
      WHERE loan_date >= DATE_SUB(NOW(), INTERVAL 60 DAY)
      GROUP BY DATE(loan_date)
      ORDER BY loan_date ASC
    `);
    const chartData = rows.map(r => ({
      ...r,
      date: r.date ? new Date(r.date).toISOString().split('T')[0] : null,
    }));
    res.json({ chartData });
  } catch (error) {
    console.error('Dashboard chart error:', error);
    res.status(500).json({ message: 'Gagal mengambil data chart.' });
  }
};
