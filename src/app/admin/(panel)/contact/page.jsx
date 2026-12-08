'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus, FiTrash2, FiSave, FiCheckCircle } from 'react-icons/fi';

const DEFAULT_COUNTRIES = [
  { name: 'India', code: '91', flag: '🇮🇳' },
  { name: 'US / Canada', code: '1', flag: '🇺🇸' },
  { name: 'UK', code: '44', flag: '🇬🇧' },
  { name: 'UAE', code: '971', flag: '🇦🇪' },
];

export default function ContactAdmin() {
  const router = useRouter();
  const [data, setData] = useState({
    label: 'Get In Touch',
    heading: '',
    email: '',
    phone: '',
    whatsapp: '',
    countries: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    fetch('/api/contact-content')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        if (!r.ok) return null;
        return r.json();
      })
      .then((d) => {
        if (d) {
          setData({
            label: d.label || '',
            heading: d.heading || '',
            email: d.email || '',
            phone: d.phone || '',
            whatsapp: d.whatsapp || '',
            countries: Array.isArray(d.countries) && d.countries.length > 0 ? d.countries : DEFAULT_COUNTRIES,
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const update = (patch) => setData((p) => ({ ...p, ...patch }));

  const addCountry = () => update({ countries: [...data.countries, { name: '', code: '', flag: '🌐' }] });
  const removeCountry = (i) => update({ countries: data.countries.filter((_, idx) => idx !== i) });
  const setCountry = (i, patch) => update({ countries: data.countries.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) });

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/contact-content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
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
      <div className="max-w-2xl space-y-4">
        <div className="h-10 w-48 bg-white/[0.03] rounded-2xl animate-pulse" />
        <div className="h-64 bg-white/[0.03] rounded-2xl animate-pulse" />
      </div>
    );
  }

  const inputCls = 'w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-[#ff6b1a]/60 transition-colors';

  return (
    <div className="max-w-2xl">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-white font-black text-3xl tracking-tight mb-1">Contact Page</h1>
          <p className="text-white/30 text-sm">Manage contact info and country dial codes.</p>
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

      <div className="space-y-4">
        {/* Section label */}
        <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Section Label</p>
          <input value={data.label} onChange={(e) => update({ label: e.target.value })} placeholder="Get In Touch" className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none" />
        </div>

        {/* Heading */}
        <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
          <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Heading text (optional override)</p>
          <input value={data.heading} onChange={(e) => update({ heading: e.target.value })} placeholder="Let's build something cool." className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none" />
        </div>

        {/* Email / Phone / WhatsApp */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Email</p>
            <input type="email" value={data.email} onChange={(e) => update({ email: e.target.value })} placeholder="you@example.com" className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none" />
          </div>
          <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Phone</p>
            <input value={data.phone} onChange={(e) => update({ phone: e.target.value })} placeholder="+91 98765 43210" className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none" />
          </div>
          <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
            <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">WhatsApp #</p>
            <input value={data.whatsapp} onChange={(e) => update({ whatsapp: e.target.value })} placeholder="919876543210" className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none" />
          </div>
        </div>

        {/* Countries */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[10px] text-white/30 uppercase tracking-widest">Dial Code Countries ({data.countries.length})</p>
            <button
              onClick={addCountry}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all"
            >
              <FiPlus /> Add
            </button>
          </div>

          <div className="space-y-2">
            {data.countries.map((c, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/8 rounded-xl px-3 py-2 flex items-center gap-2">
                <input
                  value={c.flag || ''}
                  onChange={(e) => setCountry(i, { flag: e.target.value })}
                  placeholder="🇮🇳"
                  className="w-12 bg-transparent text-lg focus:outline-none text-center"
                  maxLength={4}
                />
                <input
                  value={c.name}
                  onChange={(e) => setCountry(i, { name: e.target.value })}
                  placeholder="Country name"
                  className="flex-1 bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none min-w-0"
                />
                <input
                  value={c.code}
                  onChange={(e) => setCountry(i, { code: e.target.value.replace(/\D/g, '') })}
                  placeholder="91"
                  className="w-16 bg-transparent text-white/70 text-sm placeholder:text-white/15 focus:outline-none text-right"
                />
                <span className="text-white/20 text-xs shrink-0">+{c.code || '…'}</span>
                <button onClick={() => removeCountry(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors shrink-0">
                  <FiTrash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
