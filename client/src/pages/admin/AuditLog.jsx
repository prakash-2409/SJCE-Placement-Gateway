import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Pagination } from '../../components/ui/Table';
import { HiOutlineShieldCheck } from 'react-icons/hi2';

const ACTION_COLORS = {
  STUDENT_IMPORT: 'bg-blue-100 text-blue-700',
  SUBMISSION_APPROVED: 'bg-emerald-100 text-emerald-700',
  SUBMISSION_REJECTED: 'bg-red-100 text-red-700',
  PASSWORD_RESET: 'bg-amber-100 text-amber-700',
  DEADLINE_UPDATED: 'bg-purple-100 text-purple-700',
  GATE_FLAG_SET: 'bg-indigo-100 text-indigo-700',
  GATE_EXEMPTION_CHANGED: 'bg-indigo-100 text-indigo-700',
  EXPORT_GENERATED: 'bg-cyan-100 text-cyan-700',
  STUDENT_DEACTIVATED: 'bg-gray-100 text-gray-700',
};

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 30 });
      if (actionFilter) params.set('action', actionFilter);
      const { data: res } = await api.get(`/admin/audit-logs?${params}`);
      setLogs(res.data.logs);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const actionTypes = [
    '', 'STUDENT_IMPORT', 'SUBMISSION_APPROVED', 'SUBMISSION_REJECTED',
    'PASSWORD_RESET', 'DEADLINE_UPDATED', 'GATE_FLAG_SET',
    'EXPORT_GENERATED', 'STUDENT_DEACTIVATED',
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <HiOutlineShieldCheck className="w-6 h-6 text-primary-600" />
            <h1 className="text-2xl font-extrabold text-surface-900">Audit Log</h1>
          </div>
          <p className="text-sm text-surface-500 mt-1">
            🔒 Immutable record — {total} entries. No edit or delete operations allowed.
          </p>
        </div>
      </div>

      {/* Filter */}
      <div>
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="px-4 py-2.5 rounded-xl border border-surface-300 text-sm font-medium text-surface-700 focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
        >
          <option value="">All Actions</option>
          {actionTypes.filter(Boolean).map((a) => (
            <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Logs */}
      {loading ? (
        <div className="space-y-2">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <p className="text-lg font-semibold">No audit entries found.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Timestamp</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Action</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Admin</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Student</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-surface-50">
                    <td className="px-4 py-3 text-xs text-surface-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${ACTION_COLORS[log.action] || 'bg-surface-100 text-surface-600'}`}>
                        {log.action.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-surface-700 text-xs">
                      {log.performedBy?.adminName || '—'}
                    </td>
                    <td className="px-4 py-3 text-surface-700 text-xs">
                      {log.affectedStudent?.studentName
                        ? `${log.affectedStudent.studentName} (${log.affectedStudent.studentRollNo})`
                        : '—'}
                    </td>
                    <td className="px-4 py-3 text-xs text-surface-500 max-w-xs truncate">
                      {log.details?.marksAwarded != null && `Marks: ${log.details.marksAwarded}`}
                      {log.details?.teacherNote && ` — "${log.details.teacherNote}"`}
                      {log.details?.metadata && typeof log.details.metadata === 'object' &&
                        !log.details.marksAwarded && JSON.stringify(log.details.metadata).slice(0, 80)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
