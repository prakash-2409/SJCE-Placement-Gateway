import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { TierBadge, StatusBadge } from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import { HiOutlineArrowLeft, HiOutlineLockClosed, HiOutlineClock } from 'react-icons/hi2';

export default function StudentDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('submissions'); // 'submissions' | 'audit'
  const [resetModal, setResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    fetchStudent();
  }, [id]);

  const fetchStudent = async () => {
    try {
      const { data: res } = await api.get(`/admin/students/${id}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setResetting(true);
    try {
      await api.post(`/admin/students/${id}/reset-password`);
      setResetModal(false);
      alert('Password has been reset to the roll number.');
    } catch (err) {
      alert(err?.response?.data?.message || 'Reset failed.');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return <div className="space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>;
  }

  if (!data) return <p className="text-surface-500">Student not found.</p>;

  const { student, submissionsByCheckpoint, scoreBreakdown, auditLogs } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-primary-600 transition-colors">
        <HiOutlineArrowLeft className="w-4 h-4" /> Back
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-surface-900">{student.name}</h1>
          <p className="text-sm text-surface-500 mt-1">
            {student.rollNo} · {student.department} · Batch {student.batch}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <TierBadge tier={student.tierEligibility} size="md" />
          <button
            onClick={() => setResetModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-100 text-surface-700 text-xs font-semibold rounded-lg hover:bg-surface-200 transition-colors"
          >
            <HiOutlineLockClosed className="w-3.5 h-3.5" />
            Reset Password
          </button>
        </div>
      </div>

      {/* Score Summary */}
      <div className="bg-white rounded-2xl border border-surface-200 p-5 shadow-sm">
        <h2 className="text-sm font-bold text-surface-700 mb-3">Score Breakdown</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(scoreBreakdown).map(([code, info]) => (
            <div key={code} className="p-3 bg-surface-50 rounded-xl">
              <p className="text-xs font-medium text-surface-500 truncate">{info.name}</p>
              <p className="text-lg font-extrabold text-surface-900 mt-1">{info.totalMarks}</p>
              <p className="text-[10px] text-surface-400">{info.approvedCount} approved · {info.pendingCount} pending</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <span className="text-sm font-medium text-surface-500">Total Verified:</span>
          <span className="text-xl font-extrabold text-surface-900">{student.totalMarks}</span>
          <span className="text-sm text-surface-400">/ 260</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-100 rounded-xl p-1">
        <button
          onClick={() => setTab('submissions')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            tab === 'submissions' ? 'bg-white text-primary-700 shadow-sm' : 'text-surface-500 hover:text-surface-700'
          }`}
        >
          Submissions
        </button>
        <button
          onClick={() => setTab('audit')}
          className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            tab === 'audit' ? 'bg-white text-primary-700 shadow-sm' : 'text-surface-500 hover:text-surface-700'
          }`}
        >
          Audit Trail
        </button>
      </div>

      {/* Submissions Tab */}
      {tab === 'submissions' && (
        <div className="space-y-4">
          {Object.entries(submissionsByCheckpoint).map(([code, { checkpoint, submissions }]) => (
            <div key={code} className="bg-white rounded-2xl border border-surface-200 overflow-hidden">
              <div className="px-5 py-3 bg-surface-50 border-b border-surface-200 flex items-center justify-between">
                <h3 className="font-bold text-surface-900">{checkpoint.name}</h3>
                <span className="text-xs text-surface-500">{submissions.length} submission{submissions.length !== 1 ? 's' : ''}</span>
              </div>
              {submissions.length === 0 ? (
                <p className="px-5 py-4 text-sm text-surface-400">No submissions yet.</p>
              ) : (
                <div className="divide-y divide-surface-100">
                  {submissions.map((sub) => (
                    <div key={sub._id} className="px-5 py-3 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-surface-900 capitalize">{sub.subItemCode.replace(/_/g, ' ')}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-surface-400">
                            {new Date(sub.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                          {sub.reviewedAt && sub.reviewedBy && (
                            <span className="text-xs text-surface-400">
                              · reviewed by {sub.reviewedBy.name}
                            </span>
                          )}
                        </div>
                        {sub.teacherNote && (
                          <p className="text-xs text-surface-600 mt-1 italic">"{sub.teacherNote}"</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {sub.marksAwarded > 0 && (
                          <span className="text-sm font-bold text-emerald-600">+{sub.marksAwarded}</span>
                        )}
                        <StatusBadge status={sub.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Audit Trail Tab */}
      {tab === 'audit' && (
        <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
          <div className="px-5 py-3 bg-surface-50 border-b border-surface-200">
            <p className="text-xs font-semibold text-surface-500 uppercase tracking-wider">🔒 Immutable Record</p>
          </div>
          {auditLogs.length === 0 ? (
            <p className="px-5 py-8 text-sm text-surface-400 text-center">No audit entries for this student.</p>
          ) : (
            <div className="divide-y divide-surface-100">
              {auditLogs.map((log) => (
                <div key={log._id} className="px-5 py-3 flex items-center gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-surface-900">{log.action.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-surface-500">
                      by {log.performedBy.adminName} · {new Date(log.timestamp).toLocaleString('en-IN')}
                    </p>
                    {log.details?.marksAwarded > 0 && (
                      <span className="text-xs text-surface-600">Marks: {log.details.marksAwarded}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reset Password Modal */}
      <Modal isOpen={resetModal} onClose={() => setResetModal(false)} title="Reset Password" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-surface-600">
            Reset <strong>{student.name}</strong>'s password to their roll number (<code className="bg-surface-100 px-1.5 py-0.5 rounded text-xs">{student.rollNo}</code>)?
          </p>
          <p className="text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
            The student will need to change their password on next login.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => setResetModal(false)}
              className="flex-1 py-2.5 bg-surface-100 text-surface-700 text-sm font-semibold rounded-xl hover:bg-surface-200"
            >
              Cancel
            </button>
            <button
              onClick={handleResetPassword}
              disabled={resetting}
              className="flex-1 py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 disabled:opacity-50"
            >
              {resetting ? 'Resetting...' : 'Reset Password'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
