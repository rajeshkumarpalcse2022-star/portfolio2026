'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const input =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#ff6b1a]/50 transition-colors';
const label = 'block text-[10px] tracking-[0.2em] uppercase font-bold text-white/40 mb-2';

const EMPTY = { name: '', email: '', phone: '', source: '', notes: '', status: 'New' };
const STATUSES = ['New', 'Contacted', 'Won', 'Lost'];
const STATUS_STYLE = {
  New: 'border-blue-400/30 text-blue-300',
  Contacted: 'border-yellow-400/30 text-yellow-300',
  Won: 'border-green-400/30 text-green-300',
  Lost: 'border-red-400/30 text-red-300',
};

export default function LeadsTab() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    fetch('/api/leads')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        if (!r.ok) return null;
        try { return await r.json(); } catch { return null; }
      })
      .then((data) => { setItems(data || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(load, [router]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch(editingId ? `/api/leads/${editingId}` : '/api/leads', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Failed to save lead'); return; }
      setForm(EMPTY);
      setEditingId(null);
      setShowForm(false);
      load();
    } catch {
      setError('Network error — check your connection.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (l) => {
    setForm({
      name: l.name || '',
      email: l.email || '',
      phone: l.phone || '',
      source: l.source || '',
      notes: l.notes || '',
      status: l.status || 'New',
    });
    setEditingId(l._id);
    setShowForm(true);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!confirm('Delete this lead?')) return;
    try {
      const res = await fetch(`/api/leads/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to delete lead');
        return;
      }
      load();
    } catch {
      setError('Network error — check your connection.');
    }
  };

  const setStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/leads/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to update lead');
        return;
      }
      load();
    } catch {
      setError('Network error — check your connection.');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-white text-lg font-bold">Leads</h2>
          <p className="text-white/30 text-sm">{items.length} total</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); if (!showForm) setForm(EMPTY); setError(''); }}
          className="bg-[#ff6b1a] text-black font-bold px-5 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors"
        >
          {showForm ? 'Cancel' : '+ Create Lead'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>}

      {showForm && (
        <form onSubmit={submit} className="bg-[#111] border border-white/5 rounded-2xl p-5 md:p-6 mb-8">
          <h3 className="text-white font-semibold mb-5">{editingId ? 'Edit Lead' : 'New Lead'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={label}>Name *</label>
              <input required value={form.name} onChange={(e) => set('name', e.target.value)} className={input} placeholder="Lead name" />
            </div>
            <div>
              <label className={label}>Status</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value)} className={input}>
                {STATUSES.map((s) => (
                  <option key={s} value={s} style={{ background: '#111' }}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Email</label>
              <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} className={input} placeholder="lead@example.com" />
            </div>
            <div>
              <label className={label}>Phone</label>
              <input value={form.phone} onChange={(e) => set('phone', e.target.value)} className={input} placeholder="+91 …" />
            </div>
            <div>
              <label className={label}>Source</label>
              <input value={form.source} onChange={(e) => set('source', e.target.value)} className={input} placeholder="Website / Referral / Instagram…" />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Notes</label>
              <textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} className={`${input} resize-none`} placeholder="What does this lead need?" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="bg-[#ff6b1a] text-black font-bold px-6 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors disabled:opacity-50">
            {saving ? 'Saving…' : editingId ? 'Update Lead' : 'Save Lead'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-white/20 text-sm">Loading leads…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-white/15">No leads yet. Add your first one!</div>
      ) : (
        <div className="space-y-4">
          {items.map((l) => (
            <div key={l._id} className="bg-[#111] border border-white/5 rounded-2xl p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <p className="text-white font-medium">{l.name}</p>
                    <select
                      value={l.status}
                      onChange={(e) => setStatus(l._id, e.target.value)}
                      className={`text-[10px] uppercase tracking-widest px-2 py-1 rounded-full border bg-transparent cursor-pointer focus:outline-none ${STATUS_STYLE[l.status] || 'border-white/10 text-white/40'}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} style={{ background: '#111', color: '#fff' }}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-white/35 text-xs mt-1.5">
                    {[l.email, l.phone, l.source].filter(Boolean).join(' · ') || 'No contact details'}
                  </p>
                  {l.notes && <p className="text-white/50 text-sm mt-2 leading-relaxed">{l.notes}</p>}
                  <p className="text-white/20 text-xs mt-2">
                    Added {new Date(l.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => startEdit(l)} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors">Edit</button>
                  <button onClick={() => remove(l._id)} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/30 hover:text-red-400 hover:border-red-400/30 transition-colors">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
