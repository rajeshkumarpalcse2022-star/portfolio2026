'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus, FiTrash2, FiSave, FiImage, FiX, FiArrowUp, FiArrowDown, FiCheckCircle } from 'react-icons/fi';
import gsap from 'gsap';

const EMPTY_BRAND = { name: '', logo: '', url: '', sort_order: 0 };

export default function TrustedAdmin() {
  const router = useRouter();
  const [data, setData] = useState({ label: 'Trusted By', text: '', brands: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const fileRefs = useRef({});
  const formRef = useRef(null);

  useEffect(() => {
    fetch('/api/trusted')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        if (!r.ok) return null;
        return r.json();
      })
      .then((d) => {
        if (d) setData({ label: d.label || '', text: d.text || '', brands: d.brands || [] });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const update = (patch) => setData((p) => ({ ...p, ...patch }));

  const addBrand = () => {
    update({ brands: [...data.brands, { ...EMPTY_BRAND, sort_order: data.brands.length }] });
    requestAnimationFrame(() => {
      const el = formRef.current?.lastElementChild;
      if (el) gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    });
  };

  const removeBrand = (i) => {
    update({ brands: data.brands.filter((_, idx) => idx !== i) });
  };

  const moveBrand = (i, dir) => {
    const arr = [...data.brands];
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    update({ brands: arr });
  };

  const setBrand = (i, patch) => {
    const arr = data.brands.map((b, idx) => (idx === i ? { ...b, ...patch } : b));
    update({ brands: arr });
  };

  const uploadLogo = async (i, file) => {
    if (!file) return;
    setUploadingIdx(i);
    setSaveError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', 'logo');
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        setSaveError(json.error || 'Logo upload failed');
        return;
      }
      setBrand(i, { logo: json.url });
    } catch {
      setSaveError('Logo upload failed — network error');
    } finally {
      setUploadingIdx(-1);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/trusted', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          label: data.label,
          text: data.text,
          brands: data.brands.map((b, i) => ({ ...b, sort_order: i })),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(body.error || 'Failed to save');
        return;
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSaveError('Network error — check your connection.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="h-10 w-64 bg-white/[0.03] rounded-2xl animate-pulse" />
        <div className="h-40 bg-white/[0.03] rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-white font-black text-3xl tracking-tight mb-1">Trusted By</h1>
          <p className="text-white/30 text-sm">Manage section label, heading text and client logos.</p>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className={`px-5 py-3 rounded-xl text-sm font-bold uppercase tracking-widest transition-all ${
              saved ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-[#ff6b1a] text-black hover:opacity-90'
            }`}
          >
            {saved ? <span className="flex items-center gap-1"><FiCheckCircle /> Saved</span> : saving ? 'Saving…' : <span className="flex items-center gap-1"><FiSave /> Save</span>}
          </button>
          {saveError && <p className="text-red-400 text-xs text-right max-w-[220px]">{saveError}</p>}
        </div>
      </div>

      <div className="space-y-6">
        {/* Label */}
        <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Section Label</p>
          <input
            value={data.label}
            onChange={(e) => update({ label: e.target.value })}
            placeholder="Trusted By"
            className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none"
          />
        </div>

        {/* Text (RichText markup supported) */}
        <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-1">Heading Text</p>
          <p className="text-[10px] text-white/15 mb-2">Use *italic*, **bold***, ***bold italic*** markup</p>
          <textarea
            value={data.text}
            onChange={(e) => update({ text: e.target.value })}
            rows={3}
            placeholder="Partnering with *startups* globally…"
            className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none resize-none"
          />
        </div>

        {/* Brands */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] text-white/30 uppercase tracking-widest">Brand Logos ({data.brands.length})</p>
            <button
              onClick={addBrand}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all"
            >
              <FiPlus /> Add Brand
            </button>
          </div>

          <div ref={formRef} className="space-y-3">
            {data.brands.length === 0 && (
              <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-8 text-center text-white/25 text-sm">
                No brands yet. Click &quot;Add Brand&quot; to start.
              </div>
            )}

            {data.brands.map((b, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 group hover:border-white/15 transition-colors">
                <div className="flex items-start gap-3">
                  {/* Logo preview / upload */}
                  <div
                    className="shrink-0 w-20 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer relative"
                    onClick={() => fileRefs.current[i]?.click()}
                  >
                    {b.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={b.logo} alt={b.name} className="max-w-full max-h-full object-contain p-1" />
                    ) : (
                      <FiImage className="text-white/25" size={18} />
                    )}
                    {uploadingIdx === i && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-[#ff6b1a] border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                    <input
                      ref={(el) => { fileRefs.current[i] = el; }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => uploadLogo(i, e.target.files?.[0])}
                    />
                  </div>

                  {/* Fields */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <input
                      value={b.name}
                      onChange={(e) => setBrand(i, { name: e.target.value })}
                      placeholder="Brand name"
                      className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none border-b border-white/5 pb-1"
                    />
                    <input
                      value={b.url}
                      onChange={(e) => setBrand(i, { url: e.target.value })}
                      placeholder="Website URL (optional)"
                      className="w-full bg-transparent text-white/70 text-xs placeholder:text-white/15 focus:outline-none border-b border-white/5 pb-1"
                    />
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex flex-col gap-1">
                    <button onClick={() => moveBrand(i, -1)} className="p-1.5 text-white/20 hover:text-white/60 transition-colors" title="Move up">
                      <FiArrowUp size={13} />
                    </button>
                    <button onClick={() => moveBrand(i, 1)} className="p-1.5 text-white/20 hover:text-white/60 transition-colors" title="Move down">
                      <FiArrowDown size={13} />
                    </button>
                    <button onClick={() => removeBrand(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors" title="Remove">
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
