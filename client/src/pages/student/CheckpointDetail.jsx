import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import FileUploader from '../../components/ui/FileUploader';
import { HiOutlineArrowLeft, HiOutlineClock, HiOutlineArrowUpTray } from 'react-icons/hi2';

export default function CheckpointDetail() {
  const { code } = useParams();
  const [checkpoint, setCheckpoint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(null); // { subItem } or null
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    fetchCheckpoint();
  }, [code]);

  const fetchCheckpoint = async () => {
    try {
      const { data: res } = await api.get('/student/checkpoints');
      const cp = res.data.find((c) => c.code === code);
      setCheckpoint(cp);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (file) => {
    setSelectedFile(file);
  };

  const handleUpload = async (proofType, proofUrl = '') => {
    if (!uploadModal) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('checkpointCode', code);
      formData.append('subItemCode', uploadModal.code);
      formData.append('proofType', proofType);

      if (proofType === 'link') {
        formData.append('proofUrl', proofUrl);
      } else if (selectedFile) {
        formData.append('file', selectedFile);
        formData.append('proofType', selectedFile.type === 'application/pdf' ? 'pdf' : 'image');
      }

      await api.post('/student/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUploadModal(null);
      setSelectedFile(null);
      fetchCheckpoint();
    } catch (err) {
      alert(err?.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return <div className="space-y-4">{[...Array(6)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}</div>;
  }

  if (!checkpoint) return <p className="text-surface-500">Checkpoint not found.</p>;

  const deadlinePassed = new Date() > new Date(checkpoint.deadline);
  const deadlineDate = new Date(checkpoint.deadline).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back + Header */}
      <div>
        <Link to="/student" className="inline-flex items-center gap-1.5 text-sm text-surface-500 hover:text-primary-600 transition-colors mb-4">
          <HiOutlineArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-surface-900">{checkpoint.name}</h1>
            <div className="flex items-center gap-2 mt-2">
              <HiOutlineClock className={`w-4 h-4 ${deadlinePassed ? 'text-red-500' : 'text-surface-400'}`} />
              <span className={`text-sm font-medium ${deadlinePassed ? 'text-red-500' : 'text-surface-500'}`}>
                Deadline: {deadlineDate}
                {deadlinePassed && ' — PASSED'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tier groups */}
      {['tier1', 'tier2', 'tier3'].map((tier) => {
        const tierItems = checkpoint.subItems.filter((si) => si.tier === tier);
        if (tierItems.length === 0) return null;

        const tierLabels = { tier1: 'Tier 1 — Up to 5 LPA', tier2: 'Tier 2 — 5 to 10 LPA', tier3: 'Tier 3 — Above 10 LPA' };
        const tierColors = { tier1: 'border-amber-200 bg-amber-50/50', tier2: 'border-blue-200 bg-blue-50/50', tier3: 'border-emerald-200 bg-emerald-50/50' };

        return (
          <div key={tier} className={`rounded-2xl border ${tierColors[tier]} p-5`}>
            <h3 className="text-sm font-bold text-surface-700 mb-4">{tierLabels[tier]}</h3>
            <div className="space-y-3">
              {tierItems.map((si) => {
                const sub = si.submission;
                const status = sub ? sub.status : 'not_submitted';
                const canUpload = !deadlinePassed || (sub && sub.status === 'approved');
                const isReupload = sub && sub.status !== 'approved';

                return (
                  <div key={si.code} className="flex items-center gap-4 bg-white rounded-xl p-4 border border-surface-200">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-surface-900">{si.label}</p>
                      <p className="text-xs text-surface-400 mt-0.5">{si.marksOnApproval} marks on approval</p>
                    </div>
                    <StatusBadge
                      status={deadlinePassed && status === 'not_submitted' ? 'deadline_passed' : status}
                      note={sub?.teacherNote}
                    />
                    {canUpload && status !== 'approved' && (
                      <button
                        onClick={() => { setUploadModal(si); setSelectedFile(null); }}
                        className="flex items-center gap-1.5 px-3 py-2 bg-primary-600 text-white text-xs font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        <HiOutlineArrowUpTray className="w-3.5 h-3.5" />
                        {isReupload ? 'Re-upload' : 'Upload'}
                      </button>
                    )}
                    {sub?.status === 'approved' && (
                      <span className="text-xs font-bold text-emerald-600">+{sub.marksAwarded}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Upload Modal */}
      <Modal
        isOpen={!!uploadModal}
        onClose={() => { setUploadModal(null); setSelectedFile(null); }}
        title={`Upload Proof: ${uploadModal?.label || ''}`}
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-surface-500">
            Upload a screenshot, PDF, or submit a link as proof for this item.
            <span className="font-semibold text-surface-700"> ({uploadModal?.marksOnApproval} marks on approval)</span>
          </p>
          <FileUploader
            onFileSelect={(file) => {
              setSelectedFile(file);
            }}
            onLinkSubmit={(url) => {
              handleUpload('link', url);
            }}
          />
          {selectedFile && (
            <button
              onClick={() => handleUpload(selectedFile.type === 'application/pdf' ? 'pdf' : 'image')}
              disabled={uploading}
              className="w-full py-3 bg-primary-600 text-white text-sm font-bold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {uploading ? 'Uploading...' : 'Submit Proof'}
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
