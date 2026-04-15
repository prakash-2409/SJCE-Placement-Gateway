import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { CountBadge } from '../../components/ui/Badge';
import { HiOutlineUsers, HiOutlineClipboardDocumentCheck, HiOutlineCheckCircle, HiOutlineClock } from 'react-icons/hi2';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [studentsRes, queueRes, checkpointsRes] = await Promise.all([
        api.get('/admin/students?limit=1'),
        api.get('/admin/queue?limit=1'),
        api.get('/admin/checkpoints'),
      ]);

      // Get department breakdown
      const allStudents = await api.get('/admin/students?limit=9999');
      const students = allStudents.data.data.students;

      // Department-tier breakdown
      const deptBreakdown = {};
      students.forEach((s) => {
        if (!deptBreakdown[s.department]) {
          deptBreakdown[s.department] = { above_10lpa: 0, above_5lpa: 0, upto_5lpa: 0, not_eligible: 0, total: 0 };
        }
        deptBreakdown[s.department][s.tierEligibility || 'not_eligible']++;
        deptBreakdown[s.department].total++;
      });

      // Upcoming deadlines
      const now = new Date();
      const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const upcomingDeadlines = checkpointsRes.data.data.filter(
        (cp) => new Date(cp.deadline) > now && new Date(cp.deadline) <= sevenDaysLater
      );

      setStats({
        totalStudents: studentsRes.data.data.total,
        pendingVerifications: queueRes.data.data.total,
        upcomingDeadlines: upcomingDeadlines.length,
        deptBreakdown,
      });
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    );
  }

  if (!stats) return <p className="text-surface-500">Failed to load dashboard.</p>;

  const statCards = [
    {
      label: 'Total Students',
      value: stats.totalStudents,
      icon: HiOutlineUsers,
      color: 'from-primary-500 to-primary-600',
      link: '/admin/import',
    },
    {
      label: 'Pending Verifications',
      value: stats.pendingVerifications,
      icon: HiOutlineClipboardDocumentCheck,
      color: 'from-amber-500 to-orange-500',
      link: '/admin/queue',
      urgent: stats.pendingVerifications > 0,
    },
    {
      label: 'Deadlines in 7 Days',
      value: stats.upcomingDeadlines,
      icon: HiOutlineClock,
      color: 'from-red-500 to-pink-500',
      link: '/admin/deadlines',
    },
    {
      label: 'Eligible Students',
      value: Object.values(stats.deptBreakdown).reduce(
        (sum, d) => sum + d.above_10lpa + d.above_5lpa + d.upto_5lpa, 0
      ),
      icon: HiOutlineCheckCircle,
      color: 'from-emerald-500 to-green-500',
      link: '/admin/shortlist',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-surface-900">Admin Dashboard</h1>
        <p className="text-sm text-surface-500 mt-1">Placement Eligibility Portal — Overview</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <Link
            key={card.label}
            to={card.link}
            className="group relative bg-white rounded-2xl border border-surface-200 p-5 shadow-sm hover:shadow-md hover:border-primary-200 transition-all animate-slide-in-up"
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-3`}>
              <card.icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-2xl font-extrabold text-surface-900">{card.value}</p>
            <p className="text-xs font-medium text-surface-500 mt-0.5">{card.label}</p>
            {card.urgent && (
              <div className="absolute top-4 right-4">
                <CountBadge count="!" variant="danger" />
              </div>
            )}
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Link
          to="/admin/queue"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
        >
          <HiOutlineClipboardDocumentCheck className="w-4 h-4" />
          Verification Queue
          {stats.pendingVerifications > 0 && (
            <CountBadge count={stats.pendingVerifications} variant="danger" />
          )}
        </Link>
        <Link
          to="/admin/shortlist"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-surface-300 text-surface-700 text-sm font-semibold rounded-xl hover:bg-surface-50 transition-colors"
        >
          View Shortlist
        </Link>
      </div>

      {/* Department Breakdown */}
      {Object.keys(stats.deptBreakdown).length > 0 && (
        <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-surface-200">
            <h2 className="font-bold text-surface-900">Department-wise Eligibility</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="px-6 py-3 text-left font-semibold text-surface-600">Department</th>
                  <th className="px-4 py-3 text-center font-semibold text-emerald-600">Above 10 LPA</th>
                  <th className="px-4 py-3 text-center font-semibold text-blue-600">Above 5 LPA</th>
                  <th className="px-4 py-3 text-center font-semibold text-amber-600">Upto 5 LPA</th>
                  <th className="px-4 py-3 text-center font-semibold text-red-500">Not Eligible</th>
                  <th className="px-4 py-3 text-center font-semibold text-surface-600">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {Object.entries(stats.deptBreakdown).map(([dept, counts]) => (
                  <tr key={dept} className="hover:bg-surface-50">
                    <td className="px-6 py-3 font-semibold text-surface-900">{dept}</td>
                    <td className="px-4 py-3 text-center text-emerald-700 font-bold">{counts.above_10lpa}</td>
                    <td className="px-4 py-3 text-center text-blue-700 font-bold">{counts.above_5lpa}</td>
                    <td className="px-4 py-3 text-center text-amber-700 font-bold">{counts.upto_5lpa}</td>
                    <td className="px-4 py-3 text-center text-red-500 font-bold">{counts.not_eligible}</td>
                    <td className="px-4 py-3 text-center text-surface-900 font-bold">{counts.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
