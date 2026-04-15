import { useState, useEffect } from 'react';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui/Badge';

export default function MySubmissions() {
  const [grouped, setGrouped] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await api.get('/student/submissions');
        setGrouped(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>;
  }

  const entries = Object.entries(grouped);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-extrabold text-surface-900">My Submissions</h1>

      {entries.length === 0 ? (
        <div className="text-center py-16 text-surface-400">
          <p className="text-lg font-semibold mb-1">No submissions yet</p>
          <p className="text-sm">Start uploading proofs from the checkpoint pages.</p>
        </div>
      ) : (
        entries.map(([cpCode, subs]) => (
          <div key={cpCode} className="bg-white rounded-2xl border border-surface-200 overflow-hidden">
            <div className="px-5 py-4 bg-surface-50 border-b border-surface-200">
              <h2 className="font-bold text-surface-900 capitalize">{cpCode.replace(/_/g, ' ')}</h2>
              <p className="text-xs text-surface-500">{subs.length} submission{subs.length > 1 ? 's' : ''}</p>
            </div>
            <div className="divide-y divide-surface-100">
              {subs.map((sub) => (
                <div key={sub._id} className="px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-surface-900 capitalize">
                      {sub.subItemCode.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-surface-400 mt-0.5">
                      Submitted {new Date(sub.submittedAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                    {sub.teacherNote && (
                      <p className="text-xs text-red-600 mt-1 bg-red-50 px-2 py-1 rounded-lg inline-block">
                        Note: {sub.teacherNote}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {sub.status === 'approved' && (
                      <span className="text-sm font-bold text-emerald-600">+{sub.marksAwarded}</span>
                    )}
                    <StatusBadge status={sub.status} />
                    {sub.proofUrl && (
                      <a
                        href={sub.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary-600 hover:text-primary-700 font-semibold"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
