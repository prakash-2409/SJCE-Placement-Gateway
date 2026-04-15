import { useState, useEffect } from 'react';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Table';
import Modal from '../../components/ui/Modal';
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineEye } from 'react-icons/hi2';

export default function VerificationQueue() {
  const [submissions, setSubmissions] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [reviewAction, setReviewAction] = useState('');
  const [marks, setMarks] = useState(0);
  const [note, setNote] = useState('');
  const [reviewing, setReviewing] = useState(false);

  useEffect(() => {
    fetchQueue();
  }, [page]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get(`/admin/queue?page=${page}&limit=20`);
      setSubmissions(res.data.submissions);
      setPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async () => {
    if (!selected || !reviewAction) return;
    if (reviewAction === 'reject' && !note.trim()) {
      alert('Teacher note is required for rejection.');
      return;
    }

    setReviewing(true);
    try {
      await api.patch(`/admin/submissions/${selected._id}/review`, {
        action: reviewAction,
        marksAwarded: reviewAction === 'approve' ? marks : 0,
        teacherNote: note,
      });

      setSelected(null);
      setReviewAction('');
      setMarks(0);
      setNote('');
      fetchQueue();
    } catch (err) {
      alert(err?.response?.data?.message || 'Review failed.');
    } finally {
      setReviewing(false);
    }
  };

  const openReview = (sub) => {
    setSelected(sub);
    setMarks(sub.maxMarks || 0);
    setNote('');
    setReviewAction('');
  };

  if (loading && submissions.length === 0) {
    return <div className="space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-surface-900">Verification Queue</h1>
        <p className="text-sm text-surface-500 mt-1">{total} pending submission{total !== 1 ? 's' : ''} awaiting review</p>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-20 text-surface-400">
          <HiOutlineCheckCircle className="w-16 h-16 mx-auto mb-3 opacity-30" />
          <p className="text-lg font-semibold">All caught up!</p>
          <p className="text-sm">No pending submissions to review.</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Student</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Checkpoint</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Sub-Item</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Submitted</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Proof</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-surface-50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-surface-900">{sub.student?.name}</p>
                        <p className="text-xs text-surface-500">{sub.student?.rollNo} · {sub.student?.department}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-surface-700 font-medium">{sub.checkpointName}</td>
                    <td className="px-4 py-3 text-surface-600 text-xs">{sub.subItemLabel}</td>
                    <td className="px-4 py-3 text-surface-500 text-xs">
                      {new Date(sub.submittedAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={sub.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 font-semibold"
                      >
                        <HiOutlineEye className="w-3.5 h-3.5" />
                        View
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => openReview(sub)}
                        className="px-3 py-1.5 bg-primary-600 text-white text-xs font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      {/* Review Modal */}
      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Review Submission"
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            {/* Student info */}
            <div className="p-4 bg-surface-50 rounded-xl">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-surface-500">Student</p>
                  <p className="font-bold text-surface-900">{selected.student?.name}</p>
                </div>
                <div>
                  <p className="text-surface-500">Roll No</p>
                  <p className="font-bold text-surface-900">{selected.student?.rollNo}</p>
                </div>
                <div>
                  <p className="text-surface-500">Checkpoint</p>
                  <p className="font-bold text-surface-900">{selected.checkpointName}</p>
                </div>
                <div>
                  <p className="text-surface-500">Sub-Item</p>
                  <p className="font-bold text-surface-900">{selected.subItemLabel}</p>
                </div>
              </div>
            </div>

            {/* Proof preview */}
            <div>
              <p className="text-sm font-semibold text-surface-700 mb-2">Proof ({selected.proofType})</p>
              {selected.proofType === 'link' ? (
                <a
                  href={selected.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-600 hover:underline break-all"
                >
                  {selected.proofUrl}
                </a>
              ) : selected.proofType === 'image' ? (
                <img
                  src={selected.proofUrl}
                  alt="Proof"
                  className="max-h-80 rounded-xl border border-surface-200 object-contain w-full bg-surface-50"
                />
              ) : (
                <a
                  href={selected.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-surface-100 text-surface-700 rounded-lg text-sm font-semibold hover:bg-surface-200"
                >
                  📄 Open PDF
                </a>
              )}
            </div>

            {/* Review form */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-surface-700 mb-1.5">
                  Marks to Award (max: {selected.maxMarks})
                </label>
                <input
                  type="number"
                  min="0"
                  max={selected.maxMarks}
                  value={marks}
                  onChange={(e) => setMarks(Number(e.target.value))}
                  className="w-32 px-4 py-2.5 rounded-xl border border-surface-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-surface-700 mb-1.5">
                  Teacher Note {reviewAction === 'reject' && <span className="text-red-500">*</span>}
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional for approval, required for rejection"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl border border-surface-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => { setReviewAction('approve'); }}
                  disabled={reviewing}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                    reviewAction === 'approve'
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  <HiOutlineCheckCircle className="w-5 h-5" />
                  Approve
                </button>
                <button
                  onClick={() => { setReviewAction('reject'); }}
                  disabled={reviewing}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
                    reviewAction === 'reject'
                      ? 'bg-red-600 text-white shadow-lg shadow-red-500/25'
                      : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                  }`}
                >
                  <HiOutlineXCircle className="w-5 h-5" />
                  Reject
                </button>
              </div>
              {reviewAction && (
                <button
                  onClick={handleReview}
                  disabled={reviewing}
                  className="w-full py-3 bg-primary-600 text-white text-sm font-bold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
                >
                  {reviewing ? 'Processing...' : `Confirm ${reviewAction === 'approve' ? 'Approval' : 'Rejection'}`}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
