'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { inr, fmtDate } from './AgreementDoc';

const input =
  'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[#ff6b1a]/50 transition-colors';
const label = 'block text-[10px] tracking-[0.2em] uppercase font-bold text-white/40 mb-2';

const EMPTY = { title: '', clientName: '', clientEmail: '', totalCost: '', status: 'In Progress' };

const STATUS_STYLE = {
  'In Progress': 'border-blue-400/30 text-blue-300',
  'On Hold': 'border-yellow-400/30 text-yellow-300',
  Completed: 'border-green-400/30 text-green-300',
};

export default function ProjectsTab() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    fetch('/api/client-projects')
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
      const res = await fetch(editingId ? `/api/client-projects/${editingId}` : '/api/client-projects', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, totalCost: Number(form.totalCost) || 0 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(data.error || 'Failed to save project'); return; }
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

  const startEdit = (p) => {
    setForm({
      title: p.title || '',
      clientName: p.clientName || '',
      clientEmail: p.clientEmail || '',
      totalCost: p.totalCost ?? '',
      status: p.status || 'In Progress',
    });
    setEditingId(p._id);
    setShowForm(true);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (id) => {
    if (!confirm('Delete this project?')) return;
    try {
      const res = await fetch(`/api/client-projects/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to delete project');
        return;
      }
      load();
    } catch {
      setError('Network error — check your connection.');
    }
  };

  const patch = async (id, body) => {
    try {
      const res = await fetch(`/api/client-projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'Failed to update project');
        return;
      }
      setError('');
      load();
    } catch {
      setError('Network error — check your connection.');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-white text-lg font-bold">Projects</h2>
          <p className="text-white/30 text-sm">{items.length} total</p>
        </div>
        <button
          onClick={() => { setShowForm(!showForm); setEditingId(null); if (!showForm) setForm(EMPTY); setError(''); }}
          className="bg-[#ff6b1a] text-black font-bold px-5 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors"
        >
          {showForm ? 'Cancel' : '+ Create Project'}
        </button>
      </div>

      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">{error}</div>}

      {showForm && (
        <form onSubmit={submit} className="bg-[#111] border border-white/5 rounded-2xl p-5 md:p-6 mb-8">
          <h3 className="text-white font-semibold mb-5">{editingId ? 'Edit Project' : 'New Project'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className={label}>Project Title *</label>
              <input required value={form.title} onChange={(e) => set('title', e.target.value)} className={input} placeholder="e.g. Custom Printing E-Commerce Website" />
            </div>
            <div>
              <label className={label}>Status</label>
              <select value={form.status} onChange={(e) => set('status', e.target.value)} className={input}>
                {['In Progress', 'On Hold', 'Completed'].map((s) => (
                  <option key={s} value={s} style={{ background: '#111' }}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label}>Client Name</label>
              <input value={form.clientName} onChange={(e) => set('clientName', e.target.value)} className={input} placeholder="Client name" />
            </div>
            <div>
              <label className={label}>Client Email</label>
              <input type="email" value={form.clientEmail} onChange={(e) => set('clientEmail', e.target.value)} className={input} placeholder="client@example.com" />
            </div>
            <div>
              <label className={label}>Total Project Cost (₹) *</label>
              <input required type="number" min="0" value={form.totalCost} onChange={(e) => set('totalCost', e.target.value)} className={input} placeholder="20000" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="bg-[#ff6b1a] text-black font-bold px-6 py-2.5 rounded-xl text-sm uppercase tracking-widest hover:bg-[#ff8c42] transition-colors disabled:opacity-50">
            {saving ? 'Saving…' : editingId ? 'Update Project' : 'Create Project'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-white/20 text-sm">Loading projects…</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-white/15">No projects yet. Create your first one!</div>
      ) : (
        <div className="space-y-5">
          {items.map((p) => (
            <ProjectCard key={p._id} p={p} onPatch={patch} onEdit={() => startEdit(p)} onDelete={() => remove(p._id)} setError={setError} />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({ p, onPatch, onEdit, onDelete, setError }) {
  const paid = (p.clientPayments || []).reduce((s, x) => s + (Number(x.amount) || 0), 0);
  const due = Math.max(0, (Number(p.totalCost) || 0) - paid);

  const [engName, setEngName] = useState('');
  const [payEng, setPayEng] = useState('');
  const [payAmt, setPayAmt] = useState('');
  const [payDate, setPayDate] = useState('');
  const [clientAmt, setClientAmt] = useState('');
  const [clientDate, setClientDate] = useState('');

  const engineers = p.engineers || [];
  const engPayments = p.engineerPayments || [];

  const addEngineer = (e) => {
    e.preventDefault();
    const name = engName.trim();
    if (!name) return;
    if (engineers.includes(name)) { setEngName(''); return; }
    onPatch(p._id, { engineers: [...engineers, name] });
    setEngName('');
  };

  const removeEngineer = (name) => {
    const next = engineers.filter((x) => x !== name);
    onPatch(p._id, { engineers: next });
  };

  const addClientPayment = (e) => {
    e.preventDefault();
    const amount = Number(clientAmt) || 0;
    if (amount <= 0) return;
    onPatch(p._id, { addClientPayment: { amount, paidAt: clientDate || new Date().toISOString() } });
    setClientAmt('');
    setClientDate('');
  };

  const addEngineerPayment = (e) => {
    e.preventDefault();
    const engineer = payEng || engineers[0] || '';
    const amount = Number(payAmt) || 0;
    if (!engineer || amount <= 0) return;
    onPatch(p._id, { addEngineerPayment: { engineer, amount, paidAt: payDate || new Date().toISOString() } });
    setPayAmt('');
    setPayDate('');
  };

  return (
    <div className="bg-[#111] border border-white/5 rounded-2xl p-5 md:p-6">
      {/* header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <p className="text-white font-semibold">{p.title}</p>
            <span className={`text-[10px] uppercase tracking-widest px-2.5 py-1 rounded-full border ${STATUS_STYLE[p.status] || 'border-white/10 text-white/40'}`}>
              {p.status}
            </span>
          </div>
          <p className="text-white/35 text-xs mt-1">
            {[p.clientName, p.clientEmail].filter(Boolean).join(' · ') || 'No client details'}
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={onEdit} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-white/30 transition-colors">Edit</button>
          <button onClick={onDelete} className="text-xs px-3 py-1.5 rounded-full border border-white/10 text-white/30 hover:text-red-400 hover:border-red-400/30 transition-colors">Delete</button>
        </div>
      </div>

      {/* money summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="bg-white/5 border border-white/5 rounded-xl p-3">
          <p className="text-white/35 text-[10px] uppercase tracking-widest mb-1">Total</p>
          <p className="text-white font-bold text-sm md:text-base">{inr(p.totalCost)}</p>
        </div>
        <div className="bg-green-500/5 border border-green-500/10 rounded-xl p-3">
          <p className="text-green-400/60 text-[10px] uppercase tracking-widest mb-1">Paid</p>
          <p className="text-green-400 font-bold text-sm md:text-base">{inr(paid)}</p>
        </div>
        <div className="bg-[#ff6b1a]/5 border border-[#ff6b1a]/10 rounded-xl p-3">
          <p className="text-[#ff6b1a]/70 text-[10px] uppercase tracking-widest mb-1">Due</p>
          <p className="text-[#ff6b1a] font-bold text-sm md:text-base">{inr(due)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* client payments */}
        <div className="border border-white/5 rounded-xl p-4">
          <p className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-3">Client Payments</p>
          <form onSubmit={addClientPayment} className="flex gap-2 mb-3">
            <input type="number" min="1" value={clientAmt} onChange={(e) => setClientAmt(e.target.value)} className={input} placeholder="Amount ₹" />
            <input type="date" value={clientDate} onChange={(e) => setClientDate(e.target.value)} className={`${input} w-auto`} title="Payment date (auto = today)" />
            <button type="submit" className="shrink-0 bg-[#ff6b1a]/15 text-[#ff6b1a] text-xs font-bold px-4 rounded-xl hover:bg-[#ff6b1a]/25 transition-colors">Add</button>
          </form>
          {(p.clientPayments || []).length === 0 ? (
            <p className="text-white/20 text-xs">No payments yet.</p>
          ) : (
            <ul className="space-y-2">
              {[...p.clientPayments].map((x, i) => (
                <li key={i} className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-white/60">{inr(x.amount)}</span>
                  <span className="text-white/30 text-xs flex-1 text-right">{fmtDate(x.paidAt)}</span>
                  <button onClick={() => onPatch(p._id, { removeClientPayment: i })} className="text-white/20 hover:text-red-400 transition-colors text-xs" aria-label="Remove payment">✕</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* engineers */}
        <div className="border border-white/5 rounded-xl p-4">
          <p className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-3">Engineers</p>
          <form onSubmit={addEngineer} className="flex gap-2 mb-3">
            <input value={engName} onChange={(e) => setEngName(e.target.value)} className={input} placeholder="Engineer name" />
            <button type="submit" className="shrink-0 bg-white/5 text-white/70 text-xs font-bold px-4 rounded-xl hover:bg-white/10 transition-colors">Assign</button>
          </form>
          {engineers.length === 0 ? (
            <p className="text-white/20 text-xs">No engineers assigned.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {engineers.map((name) => (
                <span key={name} className="inline-flex items-center gap-1.5 text-xs bg-white/5 border border-white/10 rounded-full pl-3 pr-2 py-1.5 text-white/70">
                  {name}
                  <button onClick={() => removeEngineer(name)} className="text-white/30 hover:text-red-400 transition-colors" aria-label={`Remove ${name}`}>✕</button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* engineer payments */}
        <div className="border border-white/5 rounded-xl p-4 lg:col-span-2">
          <p className="text-white/50 text-[10px] uppercase tracking-widest font-bold mb-3">Engineer Payments</p>
          <form onSubmit={addEngineerPayment} className="flex flex-col sm:flex-row gap-2 mb-4">
            <select value={payEng} onChange={(e) => setPayEng(e.target.value)} className={`${input} sm:w-48`} required>
              <option value="" style={{ background: '#111' }}>Select engineer…</option>
              {engineers.map((n) => (
                <option key={n} value={n} style={{ background: '#111' }}>{n}</option>
              ))}
            </select>
            <input type="number" min="1" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} className={input} placeholder="Amount ₹" required />
            <input type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} className={`${input} sm:w-auto`} title="Paid date (auto = today)" />
            <button type="submit" className="shrink-0 bg-[#ff6b1a] text-black text-xs font-bold px-5 rounded-xl hover:bg-[#ff8c42] transition-colors">Record Payment</button>
          </form>

          {engineers.length === 0 ? (
            <p className="text-white/20 text-xs">Assign an engineer first.</p>
          ) : (
            <div className="space-y-3">
              {engineers.map((name) => {
                const pays = engPayments
                  .map((x, i) => ({ ...x, idx: i }))
                  .filter((x) => x.engineer === name);
                const total = pays.reduce((s, x) => s + (Number(x.amount) || 0), 0);
                return (
                  <div key={name} className="bg-white/[0.03] border border-white/5 rounded-lg p-3">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <p className="text-white text-sm font-medium">{name}</p>
                      <p className="text-[#ff6b1a] text-sm font-bold">Paid: {inr(total)}</p>
                    </div>
                    {pays.length === 0 ? (
                      <p className="text-white/20 text-xs">No payments yet.</p>
                    ) : (
                      <ul className="space-y-1">
                        {pays.map((x) => (
                          <li key={x.idx} className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-white/55">{inr(x.amount)}</span>
                            <span className="text-white/30 flex-1 text-right">{fmtDate(x.paidAt)}</span>
                            <button onClick={() => onPatch(p._id, { removeEngineerPayment: x.idx })} className="text-white/20 hover:text-red-400 transition-colors" aria-label="Remove payment">✕</button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
