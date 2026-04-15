import { useState, useRef } from 'react';
import { HiCloudArrowUp, HiLink, HiDocumentText, HiPhoto } from 'react-icons/hi2';

export default function FileUploader({ onFileSelect, onLinkSubmit, maxSize = 5 * 1024 * 1024 }) {
  const [activeTab, setActiveTab] = useState('file');
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [linkUrl, setLinkUrl] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const validateFile = (file) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError('Only JPEG, PNG, GIF, WebP, and PDF files are allowed.');
      return false;
    }
    if (file.size > maxSize) {
      setError(`File too large. Max size: ${(maxSize / 1024 / 1024).toFixed(0)}MB`);
      return false;
    }
    setError('');
    return true;
  };

  const handleFile = (file) => {
    if (!validateFile(file)) return;
    setSelectedFile(file);

    // Preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setPreviewUrl(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setPreviewUrl(null);
    }

    if (onFileSelect) onFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleLinkSubmit = () => {
    if (!linkUrl.trim()) {
      setError('Please enter a valid URL.');
      return;
    }
    try {
      new URL(linkUrl);
      setError('');
      if (onLinkSubmit) onLinkSubmit(linkUrl);
    } catch {
      setError('Please enter a valid URL.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex rounded-xl bg-surface-100 p-1">
        <button
          onClick={() => { setActiveTab('file'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'file'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-surface-500 hover:text-surface-700'
          }`}
        >
          <HiCloudArrowUp className="w-4 h-4" />
          Upload File
        </button>
        <button
          onClick={() => { setActiveTab('link'); setError(''); }}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all ${
            activeTab === 'link'
              ? 'bg-white text-primary-600 shadow-sm'
              : 'text-surface-500 hover:text-surface-700'
          }`}
        >
          <HiLink className="w-4 h-4" />
          Submit Link
        </button>
      </div>

      {/* File Upload Tab */}
      {activeTab === 'file' && (
        <div>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`relative flex flex-col items-center justify-center gap-3 px-6 py-10 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
              dragActive
                ? 'border-primary-400 bg-primary-50'
                : 'border-surface-300 bg-surface-50 hover:border-primary-300 hover:bg-primary-50/50'
            }`}
          >
            <HiCloudArrowUp className={`w-10 h-10 ${dragActive ? 'text-primary-500' : 'text-surface-400'}`} />
            <div className="text-center">
              <p className="text-sm font-semibold text-surface-700">
                Drop your file here, or <span className="text-primary-600">browse</span>
              </p>
              <p className="text-xs text-surface-400 mt-1">
                JPEG, PNG, WebP, GIF, PDF — Max {(maxSize / 1024 / 1024).toFixed(0)}MB
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
              onChange={handleChange}
            />
          </div>

          {/* Preview */}
          {selectedFile && (
            <div className="mt-4 p-4 bg-surface-50 rounded-xl border border-surface-200">
              <div className="flex items-center gap-3">
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="w-16 h-16 rounded-lg object-cover border border-surface-200" />
                ) : (
                  <div className="w-16 h-16 flex items-center justify-center bg-red-50 rounded-lg">
                    <HiDocumentText className="w-8 h-8 text-red-400" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-surface-900 truncate">{selectedFile.name}</p>
                  <p className="text-xs text-surface-500">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="text-xs text-red-500 hover:text-red-700 font-semibold"
                >
                  Remove
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Link Tab */}
      {activeTab === 'link' && (
        <div>
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <HiLink className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://github.com/your-profile or proof URL"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-300 bg-white text-sm text-surface-900 placeholder:text-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
              />
            </div>
            <button
              onClick={handleLinkSubmit}
              className="px-5 py-3 bg-primary-600 text-white rounded-xl text-sm font-semibold hover:bg-primary-700 transition-colors"
            >
              Submit
            </button>
          </div>
          <p className="mt-2 text-xs text-surface-400">
            Submit a link to your GitHub profile, HackerRank profile, certificate URL, etc.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>
      )}
    </div>
  );
}
