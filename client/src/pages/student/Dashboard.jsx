import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { TierBadge, StatusBadge } from '../../components/ui/Badge';
import { HiOutlineClock, HiOutlineCheckCircle, HiOutlineExclamationCircle, HiOutlineXCircle } from 'react-icons/hi2';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [gateOpen, setGateOpen] = useState(false);
  const [gateExemptions, setGateExemptions] = useState([]);
  const [gateSaving, setGateSaving] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data: res } = await api.get('/student/dashboard');
      setData(res.data);
      if (res.data.student.gateExemptedCheckpoints) {
        setGateExemptions(res.data.student.gateExemptedCheckpoints);
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGateSave = async () => {
    if (gateExemptions.length === 0 || gateExemptions.length > 3) {
      alert('Select 1 to 3 checkpoints to exempt.');
      return;
    }
    if (!confirm('GATE exemptions are final once confirmed. Are you sure?')) return;

    setGateSaving(true);
    try {
      await api.patch('/student/gate', {
        hasGateScore: true,
        gateExemptedCheckpoints: gateExemptions,
      });
      fetchDashboard();
      setGateOpen(false);
    } catch (err) {
      alert(err?.response?.data?.message || 'Failed to save GATE exemptions.');
    } finally {
      setGateSaving(false);
    }
  };

  const toggleExemption = (code) => {
    setGateExemptions((prev) => {
      if (prev.includes(code)) return prev.filter((c) => c !== code);
      if (prev.length >= 3) return prev;
      return [...prev, code];
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (!data) return <p className="text-surface-500">Failed to load dashboard.</p>;

  const { student, statusCounts, checkpointCards } = data;
  const progressPct = Math.min((student.totalMarks / 260) * 100, 100);

  const getDeadlineText = (deadline) => {
    const d = new Date(deadline);
    const now = new Date();
    const diffMs = d - now;
    if (diffMs < 0) return { text: 'Deadline passed', color: 'text-red-500' };
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (days <= 7) return { text: `${days}d left`, color: 'text-amber-500' };
    return { text: `${days}d left`, color: 'text-surface-500' };
  };

  const statusDotColors = {
    all_approved: 'bg-emerald-400',
    partial: 'bg-amber-400',
    not_started: 'bg-surface-300',
    deadline_passed: 'bg-red-400',
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-surface-900">{student.name}</h1>
          <p className="text-sm text-surface-500 mt-1">
            {student.rollNo} · {student.department} · Batch {student.batch}
          </p>
        </div>
        <TierBadge tier={student.tierEligibility} size="lg" />
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-2xl border border-surface-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-surface-700">Total Verified Marks</h2>
          <span className="text-2xl font-extrabold text-surface-900">
            {student.totalMarks}
            <span className="text-sm font-medium text-surface-400"> / 260</span>
          </span>
        </div>
        <div className="w-full h-3 bg-surface-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-primary-600 transition-all duration-700"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center gap-6 mt-4">
          <div className="flex items-center gap-1.5">
            <HiOutlineCheckCircle className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-semibold text-surface-700">{statusCounts.approved} Approved</span>
          </div>
          <div className="flex items-center gap-1.5">
            <HiOutlineClock className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-semibold text-surface-700">{statusCounts.pending} Pending</span>
          </div>
          <div className="flex items-center gap-1.5">
            <HiOutlineXCircle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-semibold text-surface-700">{statusCounts.rejected} Rejected</span>
          </div>
        </div>
      </div>

      {/* Checkpoint Cards */}
      <div>
        <h2 className="text-lg font-bold text-surface-900 mb-4">Checkpoints</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checkpointCards.map((cp, idx) => {
            const dl = getDeadlineText(cp.deadline);
            return (
              <Link
                key={cp.code}
                to={`/student/checkpoints/${cp.code}`}
                className="group bg-white rounded-2xl border border-surface-200 p-5 shadow-sm hover:shadow-md hover:border-primary-200 transition-all animate-slide-in-up"
                style={{ animationDelay: `${idx * 60}ms` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${statusDotColors[cp.statusDot]}`} />
                    <h3 className="font-bold text-surface-900 group-hover:text-primary-700 transition-colors">
                      {cp.name}
                    </h3>
                  </div>
                  <span className={`text-xs font-semibold ${dl.color}`}>{dl.text}</span>
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm text-surface-500">
                  <span>
                    <span className="font-bold text-surface-900">{cp.verifiedMarks}</span>
                    <span> / {cp.maxMarks} marks</span>
                  </span>
                  <span className="text-surface-300">·</span>
                  <span>{cp.approvedSubItems}/{cp.totalSubItems} items approved</span>
                </div>
                {/* Mini progress */}
                <div className="mt-3 w-full h-1.5 bg-surface-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary-400 transition-all duration-500"
                    style={{ width: cp.maxMarks > 0 ? `${(cp.verifiedMarks / cp.maxMarks) * 100}%` : '0%' }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* GATE Section */}
      <div className="bg-white rounded-2xl border border-surface-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-bold text-surface-900">GATE Score Exemption</h2>
            <p className="text-sm text-surface-500 mt-0.5">
              Exempt up to 3 checkpoints if you have a valid GATE score.
            </p>
          </div>
          {student.gateConfirmed && (
            <StatusBadge status="approved" />
          )}
        </div>

        {student.gateConfirmed ? (
          <div className="mt-4 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
            <p className="text-sm text-emerald-800 font-medium">
              ✅ GATE exemptions confirmed for: {student.gateExemptedCheckpoints.join(', ')}
            </p>
            <p className="text-xs text-emerald-600 mt-1">
              This selection is final. Contact admin to make changes.
            </p>
          </div>
        ) : (
          <>
            {!gateOpen ? (
              <button
                onClick={() => setGateOpen(true)}
                className="mt-3 px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700 transition-colors"
              >
                I have a GATE Score
              </button>
            ) : (
              <div className="mt-4 space-y-4">
                <p className="text-sm font-medium text-surface-700">
                  Select up to 3 checkpoints to exempt ({gateExemptions.length}/3):
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {checkpointCards.map((cp) => (
                    <label
                      key={cp.code}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        gateExemptions.includes(cp.code)
                          ? 'border-primary-300 bg-primary-50'
                          : 'border-surface-200 hover:border-surface-300'
                      } ${gateExemptions.length >= 3 && !gateExemptions.includes(cp.code) ? 'opacity-40 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={gateExemptions.includes(cp.code)}
                        onChange={() => toggleExemption(cp.code)}
                        disabled={gateExemptions.length >= 3 && !gateExemptions.includes(cp.code)}
                        className="rounded border-surface-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm font-medium text-surface-700">{cp.name}</span>
                    </label>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={handleGateSave}
                    disabled={gateSaving || gateExemptions.length === 0}
                    className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {gateSaving ? 'Saving...' : 'Confirm Exemptions'}
                  </button>
                  <button
                    onClick={() => { setGateOpen(false); setGateExemptions([]); }}
                    className="px-5 py-2.5 bg-surface-100 text-surface-700 text-sm font-semibold rounded-xl hover:bg-surface-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-xs text-amber-600 font-medium bg-amber-50 px-3 py-2 rounded-lg">
                  ⚠️ GATE exemptions are final once confirmed — contact admin to change.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
