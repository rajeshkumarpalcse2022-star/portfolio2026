'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AgreementDoc, {
  DEFAULT_SCOPE,
  DEFAULT_FLEXIBILITY,
  DEFAULT_PAYMENT_TERMS,
  agreementToText,
  agreementToHtml,
  inr,
  fmtDate,
} from './AgreementDoc';

const input =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#ff6b1a]/50 transition-colors';
const label = 'block text-[10px] tracking-[0.2em] uppercase font-bold text-white/40 mb-2';

const EMPTY_FORM = {
  clientName: '',
  clientEmail: '',
  clientAddress: '',
  scopeDescription: DEFAULT_SCOPE,
  features: [''],
  totalCost: '',
  timeline: '',
  startDate: new Date().toISOString().slice(0, 10),
  flexibility: DEFAULT_FLEXIBILITY,
  paymentTerms: [...DEFAULT_PAYMENT_TERMS],
};

export default function AgreementsTab() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [preview, setPreview] = useState(null);
  const [email, setEmail] = useState(null); // agreement being emailed

  const load = () => {
    fetch('/api/agreements')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        if (!r.ok) return null;
        try { return await r.json(); } catch { return null; }
      })
      .then((data) => { setItems(data || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(load, [router]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const setListItem = (key, i, value) =>
    setForm((f) => {
      const arr = [...f[key]];
      arr[i] = value;
      return { ...f, [key]: arr };
    });

  const addListItem = (key, blank = '') =>
    setForm((f) => ({ ...f, [key]: [...f[key], blank] }));

  const removeListItem = (key, i) =>
    setForm((f) => ({ ...f, [key]: f[key].filter((_, idx) => idx !== i) }));

  const startEdit = (a) => {
    setForm({
      clientName: a.clientName || '',
      clientEmail: a.clientEmail || '',
      clientAddress: a.clientAddress || '',
      scopeDescription: a.scopeDescription || DEFAULT_SCOPE,
      features: a.features?.length ? [...a.features] : [''],
      totalCost: a.totalCost ?? '',
      timeline: a.timeline || '',
      startDate: a.startDate ? String(a.startDate).slice(0, 10) : '',
      flexibility: a.flexibility || DEFAULT_FLEXIBILITY,
      paymentTerms: a.paymentTerms?.length ? [...a.paymentTerms] : [...DEFAULT_PAYMENT_TERMS],
    });
    setEditingId(a._id);
    setShowForm(true);
    setError('');
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        features: form.features.map((s) => s.trim()).filter(Boolean),
        paymentTerms: form.paymentTerms.map((s) => s.trim()).filter(Boolean),
        totalCost: Number(form.totalCost) || 0,
      };
      const res = await fetch(editingId ? `/api/agreements/${editingId}` : '/api/agreements', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Failed to save agreement'); return; }
      setForm(EMPTY_FORM);
      setEditingId(null);
      setShowForm(false);
      setNotice('Agreement saved.');
      load();
    } catch {
      setError('Network error — check your connection.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this agreement?')) return;
    try {
      const res = await fetch(`/api/agreements/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to delete agreement');
        return;
      }
      setError('');
      setNotice('Agreement deleted.');
      load();
    } catch {
      setError('Network error — check your connection.');
    }
  };

  const download = (a) => {
    const blob = new Blob([agreementToHtml(a)], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Agreement-${(a.clientName || 'client').replace(/[^\w-]+/g, '-')}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const printDoc = () => {
    window.print();
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-white text-lg font-bold">Agreements</h2>
          <p className="text-white/30 text-sm">{items.length} saved</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); if (!showForm) setForm(EMPTY_FORM); setError(''); setNotice(''); }}
          className="bg-[#ff6b1a] text-black font-bold px-5 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors"
        >
          {showForm ? 'Cancel' : '+ Make Agreement'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>}
      {notice && <div className="bg-[#ff6b1a]/10 border border-[#ff6b1a]/20 text-[#ff8c42] text-sm rounded-xl px-4 py-3 mb-5">{notice}</div>}

      {showForm && (
        <form onSubmit={submit} className="bg-[#111] border border-white/5 rounded-2xl p-5 md:p-6 mb-8">
          <h3 className="text-white font-semibold mb-5">{editingId ? 'Edit Agreement' : 'New Agreement'}</h3>

          {/* Client */}
          <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3">Client</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={label}>Client Name *</label>
              <input required value={form.clientName} onChange={(e) => set('clientName', e.target.value)} className={input} placeholder="Full name" />
            </div>
            <div>
              <label className={label}>Client Email</label>
              <input type="email" value={form.clientEmail} onChange={(e) => set('clientEmail', e.target.value)} className={input} placeholder="client@example.com" />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Address</label>
              <input value={form.clientAddress} onChange={(e) => set('clientAddress', e.target.value)} className={input} placeholder="Street, City, PIN" />
            </div>
          </div>

          {/* Scope */}
          <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3 mt-2">1. Project Scope</p>
          <div className="mb-4">
            <label className={label}>Scope Description</label>
            <textarea rows={2} value={form.scopeDescription} onChange={(e) => set('scopeDescription', e.target.value)} className={`${input} resize-none`} />
          </div>
          <div className="mb-4">
            <label className={label}>Key Features</label>
            <div className="space-y-2">
              {form.features.map((f, i) => (
                <div key={i} className="flex gap-2">
                  <input value={f} onChange={(e) => setListItem('features', i, e.target.value)} className={input} placeholder="e.g. Homepage with product categories" />
                  <button type="button" onClick={() => removeListItem('features', i)} className="text-white/25 hover:text-red-400 transition-colors px-2 shrink-0" aria-label="Remove feature">✕</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => addListItem('features')} className="mt-2 text-xs text-[#ff6b1a] hover:text-white transition-colors">+ Add feature</button>
          </div>

          {/* Timeline & Cost */}
          <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3 mt-2">2. Timeline &amp; Cost</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className={label}>Total Cost (₹) *</label>
              <input required type="number" min="0" value={form.totalCost} onChange={(e) => set('totalCost', e.target.value)} className={input} placeholder="20000" />
            </div>
            <div>
              <label className={label}>Delivery Timeline</label>
              <input value={form.timeline} onChange={(e) => set('timeline', e.target.value)} className={input} placeholder="1 month from project start date" />
            </div>
            <div>
              <label className={label}>Start Date</label>
              <input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} className={input} />
            </div>
          </div>

          {/* Flexibility */}
          <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3 mt-2">3. Flexibility Clause</p>
          <div className="mb-4">
            <textarea rows={5} value={form.flexibility} onChange={(e) => set('flexibility', e.target.value)} className={`${input} resize-none`} />
          </div>

          {/* Payment terms */}
          <p className="text-[#ff6b1a] text-[10px] tracking-[0.25em] uppercase font-bold mb-3 mt-2">4. Payment Terms</p>
          <div className="mb-5">
            <div className="space-y-2">
              {form.paymentTerms.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <input value={t} onChange={(e) => setListItem('paymentTerms', i, e.target.value)} className={input} placeholder="Payment term" />
                  <button type="button" onClick={() => removeListItem('paymentTerms', i)} className="text-white/25 hover:text-red-400 transition-colors px-2 shrink-0" aria-label="Remove term">✕</button>
                </div>
              ))}
            </div>
            <button type="button" onClick={() => addListItem('paymentTerms')} className="mt-2 text-xs text-[#ff6b1a] hover:text-white transition-colors">+ Add term</button>
          </div>

          <button type="submit" disabled={saving} className="bg-[#ff6b1a] text-black font-bold px-6 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors disabled:opacity-50">
            {saving ? 'Saving…' : editingId ? 'Update Agreement' : 'Save Agreement'}
          </button>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="text-white/20 text-sm">Loading agreements…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-white/15">No agreements yet. Create your first one!</div>
      ) : (
        <div className="space-y-4">
          {items.map((a) => (
            <div key={a._id} className="bg-[#111] border border-white/5 rounded-2xl p-5 md:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-white font-medium">{a.clientName}</p>
                  <p className="text-white/35 text-xs mt-1">
                    {inr(a.totalCost)} · {fmtDate(a.createdAt)}
                    {a.clientEmail ? ` · ${a.clientEmail}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button onClick={() => { setPreview(a); }} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors">View</button>
                  <button onClick={() => download(a)} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors">Download</button>
                  <button onClick={() => setEmail(a)} className="text-xs px-3 py-1.5 rounded-full border border-[#ff6b1a]/40 text-[#ff6b1a] hover:bg-[#ff6b1a]/10 transition-colors">Send Email</button>
                  <button onClick={() => startEdit(a)} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors">Edit</button>
                  <button onClick={() => remove(a._id)} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/30 hover:text-red-400 hover:border-red-400/30 transition-colors">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview modal */}
      {preview && (
        <div className="fixed inset-0 z-[70] bg-black/80 overflow-y-auto p-4 md:p-10 animate-[fadeIn_0.25s_ease]">
          <div className="max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 print:hidden">
              <p className="text-white text-sm font-semibold">Agreement Preview — {preview.clientName}</p>
              <div className="flex gap-2">
                <button onClick={printDoc} className="text-xs px-4 py-2 rounded-full bg-[#ff6b1a] text-black font-bold uppercase tracking-widest hover:bg-[#ff8c42] transition-colors">Print / PDF</button>
                <button onClick={() => download(preview)} className="text-xs px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white transition-colors">Download</button>
                <button onClick={() => setPreview(null)} className="text-xs px-4 py-2 rounded-full border border-white/20 text-white/70 hover:text-white transition-colors">Close</button>
              </div>
            </div>
            <AgreementDoc a={preview} />
          </div>
        </div>
      )}

      {/* Send email modal (compose email) */}
      {email && <EmailModal a={email} onClose={() => setEmail(null)} />}
    </div>
  );
}

function EmailModal({ a, onClose }) {
  const [to, setTo] = useState(a.clientEmail || '');
  const [subject, setSubject] = useState(`Project Agreement — ${a.clientName}`);
  const [message, setMessage] = useState(
    `Hi ${a.clientName.split(' ')[0] || 'there'},\n\nPlease find the project agreement below.\n\n${agreementToText(a)}\n\nRegards,\nRajesh`
  );
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const send = async (e) => {
    e.preventDefault();
    setSending(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('to', to);
      fd.append('subject', subject);
      fd.append('message', message);
      const html = agreementToHtml(a);
      fd.append(
        'file',
        new File([html], `Agreement-${(a.clientName || 'client').replace(/[^\w-]+/g, '-')}.html`, {
          type: 'text/html',
        })
      );
      const res = await fetch('/api/admin/send-email', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Failed to send email'); return; }
      setDone(true);
    } catch {
      setError('Network error — check your connection.');
    } finally {
      setSending(false);
    }
  };

  const inputCls =
    'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#ff6b1a]/50 transition-colors';

  return (
    <div className="fixed inset-0 z-[70] bg-black/80 overflow-y-auto p-4 md:p-10 animate-[fadeIn_0.25s_ease]">
      <form onSubmit={send} className="max-w-xl mx-auto bg-[#111] border border-white/10 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-white font-semibold">Send Agreement Email</p>
          <button type="button" onClick={onClose} className="text-white/40 hover:text-white transition-colors">✕</button>
        </div>

        {done ? (
          <div className="py-8 text-center">
            <p className="text-[#ff6b1a] text-sm uppercase tracking-widest font-bold mb-2">Sent</p>
            <p className="text-white/50 text-sm">Agreement emailed to {to}.</p>
            <button type="button" onClick={onClose} className="mt-6 bg-white/10 text-white text-xs px-5 py-2.5 rounded-full hover:bg-white/20 transition-colors">Close</button>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className={label}>To *</label>
                <input required type="email" value={to} onChange={(e) => setTo(e.target.value)} className={inputCls} placeholder="client@example.com" />
              </div>
              <div>
                <label className={label}>Subject *</label>
                <input required value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className={label}>Message * (agreement auto-filled)</label>
                <textarea required rows={12} value={message} onChange={(e) => setMessage(e.target.value)} className={`${inputCls} resize-none font-mono text-xs leading-relaxed`} />
              </div>
              <p className="text-white/25 text-xs">Agreement HTML file is attached automatically.</p>
            </div>
            {error && <p className="text-red-400 text-xs mt-3">{error}</p>}
            <div className="flex gap-3 mt-5">
              <button type="submit" disabled={sending} className="bg-[#ff6b1a] text-black font-bold px-6 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors disabled:opacity-50">
                {sending ? 'Sending…' : 'Send Email'}
              </button>
              <button type="button" onClick={onClose} className="text-white/40 hover:text-white text-sm px-4">Cancel</button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
