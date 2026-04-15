import { useState, useRef } from 'react';
import Papa from 'papaparse';
import api from '../../services/api';
import { HiOutlineDocumentArrowUp, HiOutlineArrowDownTray, HiOutlineCheckCircle, HiOutlineExclamationTriangle } from 'react-icons/hi2';

export default function ImportStudents() {
  const [csvData, setCsvData] = useState(null);
  const [preview, setPreview] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileRef = useRef(null);
  const rawFileRef = useRef(null);

  const handleFile = (file) => {
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return;
    }
    setError('');
    rawFileRef.current = file;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setCsvData(results);
        setPreview(results.data.slice(0, 20)); // Show first 20 rows
        setResult(null);
      },
      error: () => {
        setError('Failed to parse CSV file.');
      },
    });
  };

  const handleImport = async () => {
    if (!rawFileRef.current) return;
    setImporting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', rawFileRef.current);

      const { data: res } = await api.post('/admin/students/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(res.data);
      setCsvData(null);
      setPreview([]);
      rawFileRef.current = null;
    } catch (err) {
      setError(err?.response?.data?.message || 'Import failed.');
      if (err?.response?.data?.data) {
        setResult(err.response.data.data);
      }
    } finally {
      setImporting(false);
    }
  };

  const downloadSample = () => {
    const csv = 'Name,Roll No,Department\nRahul Kumar,4JN22CS001,CSE\nPriya Sharma,4JN22IS002,ISE\nAmit Reddy,4JN22EC003,ECE\n';
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-surface-900">Import Students</h1>
          <p className="text-sm text-surface-500 mt-1">Upload a CSV file to bulk-import student accounts.</p>
        </div>
        <button
          onClick={downloadSample}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-surface-300 text-surface-700 text-sm font-semibold rounded-xl hover:bg-surface-50 transition-colors"
        >
          <HiOutlineArrowDownTray className="w-4 h-4" />
          Download Sample CSV
        </button>
      </div>

      {/* Upload Area */}
      {!csvData && !result && (
        <div
          onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files[0]); }}
          onClick={() => fileRef.current?.click()}
          className={`flex flex-col items-center justify-center gap-4 px-8 py-16 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
            dragActive
              ? 'border-primary-400 bg-primary-50'
              : 'border-surface-300 bg-surface-50 hover:border-primary-300'
          }`}
        >
          <HiOutlineDocumentArrowUp className={`w-14 h-14 ${dragActive ? 'text-primary-500' : 'text-surface-300'}`} />
          <div className="text-center">
            <p className="text-base font-bold text-surface-700">Drop your CSV file here</p>
            <p className="text-sm text-surface-400 mt-1">or click to browse</p>
          </div>
          <div className="text-xs text-surface-400 bg-surface-100 px-4 py-2 rounded-lg">
            Format: <code className="font-mono">Name, Roll No, Department</code>
          </div>
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
        </div>
      )}

      {/* Preview Table */}
      {csvData && preview.length > 0 && (
        <div className="bg-white rounded-2xl border border-surface-200 overflow-hidden shadow-sm">
          <div className="px-6 py-4 border-b border-surface-200 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-surface-900">Preview ({csvData.data.length} rows)</h2>
              <p className="text-xs text-surface-500">Showing first {preview.length} rows. Verify before importing.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => { setCsvData(null); setPreview([]); rawFileRef.current = null; }}
                className="px-4 py-2 bg-surface-100 text-surface-700 text-sm font-semibold rounded-xl hover:bg-surface-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={importing}
                className="px-5 py-2 bg-primary-600 text-white text-sm font-bold rounded-xl hover:bg-primary-700 transition-colors disabled:opacity-50"
              >
                {importing ? 'Importing...' : `Import ${csvData.data.length} Students`}
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-50 border-b border-surface-200">
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">#</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Name</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Roll No</th>
                  <th className="px-4 py-3 text-left font-semibold text-surface-600">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-100">
                {preview.map((row, idx) => (
                  <tr key={idx} className="hover:bg-surface-50">
                    <td className="px-4 py-2.5 text-surface-400">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-surface-900">{row.Name || row.name || ''}</td>
                    <td className="px-4 py-2.5 font-mono text-surface-700">{row['Roll No'] || row.rollno || row.RollNo || ''}</td>
                    <td className="px-4 py-2.5 text-surface-700">{row.Department || row.department || row.Dept || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="bg-white rounded-2xl border border-surface-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <HiOutlineCheckCircle className="w-8 h-8 text-emerald-500" />
            <div>
              <h2 className="text-lg font-bold text-surface-900">Import Complete</h2>
              <p className="text-sm text-surface-500">
                {result.imported} imported · {result.skipped} skipped · {result.invalid} invalid
              </p>
            </div>
          </div>

          {result.duplicates?.length > 0 && (
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
              <div className="flex items-center gap-2 mb-2">
                <HiOutlineExclamationTriangle className="w-5 h-5 text-amber-600" />
                <p className="text-sm font-semibold text-amber-800">Skipped Duplicates</p>
              </div>
              <ul className="text-xs text-amber-700 space-y-0.5">
                {result.duplicates.map((d, i) => (
                  <li key={i}>Row {d.row}: {d.data.rollNo} — {d.reason}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={() => { setResult(null); setError(''); }}
            className="px-5 py-2.5 bg-primary-600 text-white text-sm font-semibold rounded-xl hover:bg-primary-700"
          >
            Import More
          </button>
        </div>
      )}

      {error && (
        <div className="px-5 py-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}
    </div>
  );
}
