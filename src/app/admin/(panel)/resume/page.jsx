'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiUpload, FiTrash2, FiFileText, FiExternalLink, FiCheckCircle } from 'react-icons/fi';

export default function ResumeAdmin() {
  const router = useRouter();
  const [resume, setResume] = useState({ resume_url: '', resume_filename: '' });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [msg, setMsg] = useState('');
  const fileRef = useRef(null);

  const load = () => {
    fetch('/api/resume')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        return r.json();
      })
      .then((d) => { if (d) setResume(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(load, [router]);

  const handleUpload = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setMsg('Only PDF files allowed');
      return;
    }
    setUploading(true);
    setMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/resume', { method: 'POST', body: fd });
      const json = await res.json();
      if (res.ok) {
        setResume(json);
        setMsg('Resume uploaded successfully!');
      } else {
        setMsg(json.error || 'Upload failed');
      }
    } catch {
      setMsg('Upload failed');
    }
    setUploading(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete current resume?')) return;
    setDeleting(true);
    setMsg('');
    try {
      const res = await fetch('/api/resume', { method: 'DELETE' });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsg(json.error || 'Failed to delete resume');
        return;
      }
      setResume({ resume_url: '', resume_filename: '' });
      setMsg('Resume deleted successfully!');
    } catch {
      setMsg('Failed to delete resume — network error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl space-y-4">
        <div className="h-10 w-48 bg-white/[0.03] rounded-2xl animate-pulse" />
        <div className="h-48 bg-white/[0.03] rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-white font-black text-3xl tracking-tight mb-1">Resume</h1>
        <p className="text-white/30 text-sm">Upload your resume PDF. It will be linked from the About page.</p>
      </div>

      {msg && (
        <div className={`mb-6 px-4 py-3 rounded-xl text-sm border ${
          msg.includes('success') ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'
        }`}>
          {msg}
        </div>
      )}

      {/* Current resume */}
      {resume.resume_url ? (
        <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="shrink-0 w-14 h-16 rounded-xl bg-[#ff6b1a]/10 border border-[#ff6b1a]/20 flex items-center justify-center text-[#ff6b1a]">
              <FiFileText size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white font-medium text-sm truncate">{resume.resume_filename || 'resume.pdf'}</p>
              <p className="text-white/30 text-xs mt-1 truncate">{resume.resume_url}</p>
            </div>
            <div className="shrink-0 flex gap-2">
              <a
                href={resume.resume_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all"
              >
                <FiExternalLink size={12} /> View
              </a>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-red-500/5 text-red-400/70 hover:bg-red-500/10 hover:text-red-400 border border-red-500/10 hover:border-red-500/20 transition-all disabled:opacity-50"
              >
                <FiTrash2 size={12} /> {deleting ? '…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-10 text-center">
          <FiFileText className="mx-auto text-white/20 mb-3" size={36} />
          <p className="text-white/40 text-sm mb-1">No resume uploaded yet</p>
          <p className="text-white/20 text-xs">PDF only, max 10 MB</p>
        </div>
      )}

      {/* Upload area */}
      <div
        onClick={() => fileRef.current?.click()}
        className={`mt-6 border border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          uploading ? 'border-[#ff6b1a]/40 bg-[#ff6b1a]/5' : 'border-white/10 hover:border-[#ff6b1a]/40 hover:bg-white/[0.02]'
        }`}
      >
        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-2 border-[#ff6b1a] border-t-transparent rounded-full animate-spin" />
            <p className="text-white/40 text-sm">Uploading to Cloudinary…</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <FiUpload className="text-white/30" size={28} />
            <p className="text-white/50 text-sm font-medium">
              {resume.resume_url ? 'Replace resume' : 'Click to upload resume PDF'}
            </p>
            <p className="text-white/20 text-xs">or drag &amp; drop</p>
          </div>
        )}
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />
      </div>

      {resume.resume_url && (
        <div className="mt-6 flex items-center gap-2 text-green-400/70 text-xs">
          <FiCheckCircle size={14} />
          Resume is live — linked from About page automatically.
        </div>
      )}
    </div>
  );
}
