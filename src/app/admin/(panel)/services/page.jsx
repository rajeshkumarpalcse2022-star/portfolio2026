'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus, FiTrash2, FiSave, FiCheckCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import gsap from 'gsap';

const EMPTY = { title: '', description: '', focus: '', tags: '', sort_order: 0, visible: true };

export default function ServicesAdmin() {
  const router = useRouter();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const formRef = useRef(null);

  const load = () => {
    fetch('/api/services?all=true')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        try { return await r.json(); } catch { return []; }
      })
      .then((data) => {
        setServices(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(load, [router]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY);
    setShowForm(true);
    requestAnimationFrame(() => {
      if (formRef.current) gsap.fromTo(formRef.current, { x: 400, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
    });
  };

  const openEdit = (s) => {
    setEditing(s._id);
    setForm({
      title: s.title || '',
      description: s.description || '',
      focus: s.focus || s.features?.join(', ') || '',
      tags: Array.isArray(s.tags) ? s.tags.join(', ') : '',
      sort_order: s.sort_order ?? 0,
      visible: s.visible ?? true,
    });
    setShowForm(true);
    requestAnimationFrame(() => {
      if (formRef.current) gsap.fromTo(formRef.current, { x: 400, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });
    });
  };

  const closeForm = () => {
    if (formRef.current) {
      gsap.to(formRef.current, {
        x: 400, opacity: 0, duration: 0.3, ease: 'power3.in',
        onComplete: () => { setShowForm(false); setEditing(null); setForm(EMPTY); },
      });
    } else {
      setShowForm(false);
      setEditing(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError('');
    const body = {
      title: form.title,
      description: form.description,
      focus: form.focus,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      features: form.focus ? [form.focus] : [],
      sort_order: Number(form.sort_order) || 0,
      visible: form.visible,
    };
    try {
      const res = await fetch(editing ? `/api/services/${editing}` : '/api/services', {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setSaveError(j.error || 'Failed to save');
      } else {
        closeForm();
        load();
      }
    } catch {
      setSaveError('Network error');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this service?')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setSaveError(j.error || 'Failed to delete service');
        return;
      }
      setSaveError('');
      load();
    } catch {
      setSaveError('Network error — check your connection.');
    }
  };

  const toggleVisible = async (s) => {
    try {
      const res = await fetch(`/api/services/${s._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visible: !s.visible }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setSaveError(j.error || 'Failed to update visibility');
        return;
      }
      setSaveError('');
      load();
    } catch {
      setSaveError('Network error — check your connection.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="h-10 w-48 bg-white/[0.03] rounded-2xl animate-pulse" />
        {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-white/[0.03] rounded-2xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-white font-black text-3xl tracking-tight mb-1">Services</h1>
          <p className="text-white/30 text-sm">Manage homepage services section rows.</p>
        </div>
        <button
          onClick={openAdd}
          className="shrink-0 flex items-center gap-1.5 px-5 py-3 rounded-xl text-sm font-bold uppercase tracking-widest bg-[#ff6b1a] text-black hover:opacity-90 transition-all"
        >
          <FiPlus /> Add Service
        </button>
      </div>

      {saveError && !showForm && (
        <div className="mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
          {saveError}
        </div>
      )}

      <div className="space-y-3">
        {services.length === 0 && (
          <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-10 text-center text-white/25 text-sm">
            No services yet. Click &quot;Add Service&quot; to create one.
          </div>
        )}
        {services.map((s, i) => (
          <div key={s._id} className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 hover:border-white/15 transition-colors">
            <div className="flex items-start gap-3">
              <span className="shrink-0 text-[#ff6b1a]/60 font-black text-lg tracking-tight w-8">{String(i + 1).padStart(2, '0')}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-white font-bold text-sm truncate">{s.title}</h3>
                  {!s.visible && <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-white/30 uppercase tracking-wider">Hidden</span>}
                </div>
                <p className="text-white/40 text-xs mt-1 line-clamp-2">{s.description}</p>
                {s.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {s.tags.map((t) => (
                      <span key={t} className="text-[9px] px-2 py-0.5 rounded border border-white/10 text-white/30 uppercase tracking-wider">{t}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="shrink-0 flex gap-1">
                <button onClick={() => toggleVisible(s)} className="p-2 text-white/25 hover:text-white/60 transition-colors" title={s.visible ? 'Hide' : 'Show'}>
                  {s.visible ? <FiEye size={14} /> : <FiEyeOff size={14} />}
                </button>
                <button onClick={() => openEdit(s)} className="p-2 text-white/25 hover:text-[#ff6b1a] transition-colors" title="Edit">
                  <FiSave size={14} />
                </button>
                <button onClick={() => handleDelete(s._id)} className="p-2 text-white/25 hover:text-red-400 transition-colors" title="Delete">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Slide-over form */}
      {showForm && (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[600]" onClick={closeForm} />
          <div ref={formRef} className="fixed right-0 top-0 h-full w-full max-w-md bg-[#0d0d0d] border-l border-white/10 z-[610] overflow-y-auto custom-scroll p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white font-black text-xl tracking-tight">{editing ? 'Edit Service' : 'New Service'}</h2>
              <button onClick={closeForm} className="text-white/30 hover:text-white transition-colors text-xl">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Shopify & Ecommerce"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#ff6b1a]/60"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  placeholder="I build *fast* Shopify stores…"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#ff6b1a]/60 resize-none"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">Focus line</label>
                <input
                  value={form.focus}
                  onChange={(e) => setForm({ ...form, focus: e.target.value })}
                  placeholder="Shopify setup, product pages, theme…"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#ff6b1a]/60"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">Tags (comma separated)</label>
                <input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="Shopify, Ecommerce, Theme"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#ff6b1a]/60"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-white/40 uppercase tracking-widest block mb-1.5">Sort order</label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-[#ff6b1a]/60"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 text-sm text-white/50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.visible}
                      onChange={(e) => setForm({ ...form, visible: e.target.checked })}
                      className="accent-[#ff6b1a]"
                    />
                    Visible
                  </label>
                </div>
              </div>

              {saveError && <p className="text-red-400 text-sm">{saveError}</p>}

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#ff6b1a] text-black font-bold py-3.5 rounded-xl text-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-60 transition-all"
              >
                {saving ? 'Saving…' : editing ? 'Update Service' : 'Create Service'}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
