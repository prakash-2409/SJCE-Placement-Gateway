import { useState, useEffect } from 'react';
import api from '../../services/api';
import { HiOutlineClock, HiOutlineCheckCircle } from 'react-icons/hi2';

export default function ManageDeadlines() {
  const [checkpoints, setCheckpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // checkpoint code
  const [newDeadline, setNewDeadline] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCheckpoints();
  }, []);

  const fetchCheckpoints = async () => {
    try {
      const { data: res } = await api.get('/admin/checkpoints');
      setCheckpoints(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (code) => {
    if (!newDeadline) return;
    setSaving(true);
    try {
      await api.patch(`/admin/checkpoints/${code}/deadline`, {
        deadline: new Date(newDeadline).toISOString(),
      });
      setEditing(null);
      setNewDeadline('');
      fetchCheckpoints();
    } catch (err) {
      alert(err?.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="space-y-3">{[...Array(8)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-surface-900">Manage Deadlines</h1>
        <p className="text-sm text-surface-500 mt-1">Update submission deadlines for each checkpoint.</p>
      </div>

      <div className="space-y-3">
        {checkpoints.map((cp) => {
          const deadlineDate = new Date(cp.deadline);
          const isPast = deadlineDate < new Date();
          const isEditing = editing === cp.code;

          return (
            <div
              key={cp.code}
              className="bg-white rounded-2xl border border-surface-200 p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    isPast ? 'bg-red-100' : 'bg-emerald-100'
                  }`}>
                    {isPast ? (
                      <HiOutlineClock className="w-5 h-5 text-red-500" />
                    ) : (
                      <HiOutlineCheckCircle className="w-5 h-5 text-emerald-500" />
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-surface-900">{cp.name}</h3>
                    <p className="text-xs text-surface-500">{cp.subItems.length} sub-items · Code: {cp.code}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="datetime-local"
                        value={newDeadline}
                        onChange={(e) => setNewDeadline(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-surface-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                      <button
                        onClick={() => handleSave(cp.code)}
                        disabled={saving}
                        className="px-4 py-2 bg-primary-600 text-white text-xs font-bold rounded-lg hover:bg-primary-700 disabled:opacity-50"
                      >
                        {saving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        onClick={() => { setEditing(null); setNewDeadline(''); }}
                        className="px-3 py-2 bg-surface-100 text-surface-600 text-xs font-semibold rounded-lg hover:bg-surface-200"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="text-right">
                        <p className={`text-sm font-semibold ${isPast ? 'text-red-500' : 'text-surface-900'}`}>
                          {deadlineDate.toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'long', year: 'numeric',
                          })}
                        </p>
                        <p className="text-xs text-surface-400">
                          {deadlineDate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                          {isPast && ' — PASSED'}
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setEditing(cp.code);
                          // Pre-fill with current deadline in local format
                          const d = new Date(cp.deadline);
                          const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                            .toISOString()
                            .slice(0, 16);
                          setNewDeadline(local);
                        }}
                        className="px-4 py-2 bg-surface-100 text-surface-700 text-xs font-semibold rounded-lg hover:bg-surface-200 transition-colors"
                      >
                        Edit
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
