import supabase from '../config/supabase.js';

export const getStats = async (req, res) => {
  try {
    const { count: totalBooks } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true });

    const { count: totalMembers } = await supabase
      .from('members')
      .select('*', { count: 'exact', head: true });

    const { count: activeLoans } = await supabase
      .from('loans')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    const { count: lateReturns } = await supabase
      .from('loans')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'late');

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { count: prevBooks } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true })
      .lt('created_at', thirtyDaysAgo.toISOString());

    const { count: prevMembers } = await supabase
      .from('members')
      .select('*', { count: 'exact', head: true })
      .lt('join_date', thirtyDaysAgo.toISOString());

    const { count: prevLoans } = await supabase
      .from('loans')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')
      .lt('loan_date', thirtyDaysAgo.toISOString());

    const { count: prevLate } = await supabase
      .from('loans')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'late')
      .lt('loan_date', thirtyDaysAgo.toISOString());

    const calcChange = (current, previous) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    res.json({
      totalBooks: totalBooks || 0,
      totalBooksChange: calcChange(totalBooks || 0, prevBooks || 0),
      totalMembers: totalMembers || 0,
      totalMembersChange: calcChange(totalMembers || 0, prevMembers || 0),
      activeLoans: activeLoans || 0,
      activeLoansChange: calcChange(activeLoans || 0, prevLoans || 0),
      lateReturns: lateReturns || 0,
      lateReturnsChange: calcChange(lateReturns || 0, prevLate || 0),
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Gagal mengambil statistik dashboard.' });
  }
};

export const getChart = async (req, res) => {
  try {
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const { data: loans, error } = await supabase
      .from('loans')
      .select('loan_date, status, book_id, member_id')
      .gte('loan_date', sixtyDaysAgo.toISOString().split('T')[0])
      .order('loan_date', { ascending: true });

    if (error) throw error;

    const grouped = {};
    for (const loan of loans) {
      const date = loan.loan_date;
      if (!grouped[date]) {
        grouped[date] = { date, total_loans: 0, late_returns: 0, unique_books: new Set(), unique_members: new Set() };
      }
      grouped[date].total_loans++;
      if (loan.status === 'late') grouped[date].late_returns++;
      grouped[date].unique_books.add(loan.book_id);
      grouped[date].unique_members.add(loan.member_id);
    }

    const chartData = Object.values(grouped).map(g => ({
      date: g.date,
      total_loans: g.total_loans,
      late_returns: g.late_returns,
      unique_books: g.unique_books.size,
      unique_members: g.unique_members.size,
    }));

    res.json({ chartData });
  } catch (error) {
    console.error('Dashboard chart error:', error);
    res.status(500).json({ message: 'Gagal mengambil data chart.' });
  }
};
