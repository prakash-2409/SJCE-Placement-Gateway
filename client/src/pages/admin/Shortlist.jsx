import { useState, useEffect } from 'react';
import api from '../../services/api';
import { TierBadge } from '../../components/ui/Badge';
import { HiOutlineArrowDownTray } from 'react-icons/hi2';

export default function Shortlist() {
  const [tier, setTier] = useState('above_10lpa');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShortlist();
  }, [tier]);

  const fetchShortlist = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/admin/shortlist?tier=${tier}`);
      setStudents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    window.open(`/api/admin/export?tier=${tier}`, '_blank');
  };

  const tabs = [
    { key: 'above_10lpa', label: 'Above 10 LPA' },
    { key: 'above_5lpa', label: '5 to 10 LPA' },
    { key: 'upto_5lpa', label: 'Upto 5 LPA' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-surface-900">Placement Shortlist</h1>
          <p className="text-sm text-surface-500 mt-1">Eligible students by tier</p>
        </div>
        <button
          onClick={handleExport}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
        >
          <HiOutlineArrowDownTray className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      {/* Tier Tabs */}
      <div className="flex gap-1 bg-surface-100 rounded-xl p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTier(t.key)}
            className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
              tier === t.key ? 'bg-white text-primary-700 shadow-sm' : 'text-surface-500 hover:text-surface-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {loading ? (
        <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
      ) : students.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <p className="text-lg font-semibold">No eligible students for this tier.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
          <div className="px-5 py-3 bg-surface-50 border-b border-surface-200">
            <p className="text-sm font-medium text-surface-600">{students.length} student{students.length !== 1 ? 's' : ''} eligible</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">#</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Roll No</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Dept</th>
                  <th className="px-4 py-3 text-center font-semibold text-surface-600">Total Marks</th>
                  <th className="px-4 py-3 text-center font-semibold text-surface-600">Tier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {students.map((s, idx) => (
                  <tr key={s._id} className="hover:bg-surface-50">
                    <td className="px-4 py-3 text-surface-400">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-surface-900">{s.name}</td>
                    <td className="px-4 py-3 font-mono text-surface-700">{s.rollNo}</td>
                    <td className="px-4 py-3 text-surface-600">{s.department}</td>
                    <td className="px-4 py-3 text-center font-bold text-surface-900">{s.totalMarks}</td>
                    <td className="px-4 py-3 text-center">
                      <TierBadge tier={s.tierEligibility} size="sm" />
                    </td>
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
