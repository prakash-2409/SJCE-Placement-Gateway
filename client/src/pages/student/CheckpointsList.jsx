import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui/Badge';
import { HiOutlineClock } from 'react-icons/hi2';

export default function CheckpointsList() {
  const [checkpoints, setCheckpoints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data: res } = await api.get('/student/checkpoints');
        setCheckpoints(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return <div className="space-y-4">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-extrabold text-surface-900">All Checkpoints</h1>
      <div className="space-y-4">
        {checkpoints.map((cp) => {
          const deadlinePassed = new Date() > new Date(cp.deadline);
          const deadlineDate = new Date(cp.deadline).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
          });

          return (
            <Link
              key={cp.code}
              to={`/student/checkpoints/${cp.code}`}
              className="block bg-white rounded-2xl border border-surface-200 p-5 shadow-sm hover:shadow-md hover:border-primary-200 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <h2 className="text-base font-bold text-surface-900 group-hover:text-primary-700 transition-colors">
                  {cp.name}
                </h2>
                <div className="flex items-center gap-1.5">
                  <HiOutlineClock className={`w-4 h-4 ${deadlinePassed ? 'text-red-500' : 'text-surface-400'}`} />
                  <span className={`text-xs font-medium ${deadlinePassed ? 'text-red-500' : 'text-surface-500'}`}>
                    {deadlineDate}{deadlinePassed && ' — PASSED'}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {cp.subItems.map((si) => {
                  const status = si.submission ? si.submission.status : 'not_submitted';
                  return (
                    <StatusBadge key={si.code} status={deadlinePassed && status === 'not_submitted' ? 'deadline_passed' : status} />
                  );
                })}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
