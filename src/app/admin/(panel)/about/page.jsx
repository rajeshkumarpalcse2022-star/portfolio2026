'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiPlus, FiTrash2, FiSave, FiCheckCircle } from 'react-icons/fi';
import gsap from 'gsap';

const EMPTY_BLOCK = { type: 'text', content: '', cloud: false, home: true, about: true };
const EMPTY_TECH = { name: '', icon: '' };
const EMPTY_EXP = { role: '', period: '' };
const EMPTY_EDU = { degree: '', school: '', period: '' };

const ICON_OPTIONS = [
  'SiReact','SiNextdotjs','SiJavascript','SiTypescript','SiHtml5','SiCss','SiTailwindcss',
  'SiNodedotjs','SiExpress','SiFlutter','SiShopify','SiPython','FaJava','SiCplusplus',
  'SiPhp','SiGo','SiRust','SiSwift','SiKotlin','TbSql','SiMongodb','SiPostgresql',
  'SiMysql','SiRedis','SiGit','SiDocker','SiVercel','SiNetlify','SiPostman',
  'SiFigma','SiDavinciresolve','TbCut','TbBrandAdobePhotoshop','TbBrandAdobeIllustrator',
];

export default function AboutAdmin() {
  const router = useRouter();
  const [tab, setTab] = useState('content');
  const [data, setData] = useState({
    section: 'About Me',
    heading: { line1: '', line2: '', line3: '' },
    blocks: [],
    tech: [],
    experience: [],
    education: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    fetch('/api/about')
      .then(async (r) => {
        if (r.status === 401) { router.push('/admin/login'); return null; }
        if (!r.ok) return null;
        return r.json();
      })
      .then((d) => {
        if (d) {
          setData({
            section: d.section || 'About Me',
            heading: d.heading || { line1: '', line2: '', line3: '' },
            blocks: Array.isArray(d.blocks) ? d.blocks : [],
            tech: Array.isArray(d.tech) ? d.tech : [],
            experience: Array.isArray(d.experience) ? d.experience : [],
            education: Array.isArray(d.education) ? d.education : [],
          });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [router]);

  const update = (patch) => setData((p) => ({ ...p, ...patch }));

  const addBlock = () => {
    update({ blocks: [...data.blocks, { ...EMPTY_BLOCK }] });
    animateLast();
  };
  const removeBlock = (i) => update({ blocks: data.blocks.filter((_, idx) => idx !== i) });
  const setBlock = (i, patch) => update({ blocks: data.blocks.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) });

  const addTech = () => { update({ tech: [...data.tech, { ...EMPTY_TECH }] }); animateLast(); };
  const removeTech = (i) => update({ tech: data.tech.filter((_, idx) => idx !== i) });
  const setTech = (i, patch) => update({ tech: data.tech.map((t, idx) => (idx === i ? { ...t, ...patch } : t)) });

  const addExp = () => { update({ experience: [...data.experience, { ...EMPTY_EXP }] }); animateLast(); };
  const removeExp = (i) => update({ experience: data.experience.filter((_, idx) => idx !== i) });
  const setExp = (i, patch) => update({ experience: data.experience.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) });

  const addEdu = () => { update({ education: [...data.education, { ...EMPTY_EDU }] }); animateLast(); };
  const removeEdu = (i) => update({ education: data.education.filter((_, idx) => idx !== i) });
  const setEdu = (i, patch) => update({ education: data.education.map((e, idx) => (idx === i ? { ...e, ...patch } : e)) });

  const animateLast = () => {
    requestAnimationFrame(() => {
      const el = formRef.current?.lastElementChild;
      if (el) gsap.fromTo(el, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3 });
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/about', {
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
      <div className="max-w-3xl space-y-4">
        <div className="h-10 w-48 bg-white/[0.03] rounded-2xl animate-pulse" />
        <div className="h-64 bg-white/[0.03] rounded-2xl animate-pulse" />
      </div>
    );
  }

  const TABS = [
    { key: 'content', label: 'Content' },
    { key: 'tech', label: `Tech (${data.tech.length})` },
    { key: 'experience', label: `Experience (${data.experience.length})` },
    { key: 'education', label: `Education (${data.education.length})` },
  ];

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-white font-black text-3xl tracking-tight mb-1">About</h1>
          <p className="text-white/30 text-sm">Edit about page content, skills, experience and education.</p>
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

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${
              tab === t.key ? 'bg-[#ff6b1a]/10 text-[#ff6b1a] border border-[#ff6b1a]/20' : 'bg-white/[0.03] text-white/40 border border-white/5 hover:text-white/70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div ref={formRef} className="space-y-4">
        {tab === 'content' && (
          <>
            {/* Section label */}
            <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
              <p className="text-[10px] text-white/30 uppercase tracking-widest mb-2">Section Label</p>
              <input
                value={data.section}
                onChange={(e) => update({ section: e.target.value })}
                className="w-full bg-transparent text-white text-sm focus:outline-none"
              />
            </div>

            {/* Heading */}
            <div className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 space-y-3">
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Heading (3 lines)</p>
              {['line1', 'line2', 'line3'].map((ln, i) => (
                <div key={ln} className="flex items-center gap-2">
                  <span className="text-[10px] text-white/20 w-10 shrink-0">{i === 2 ? 'ghost' : `L${i + 1}`}</span>
                  <input
                    value={data.heading[ln] || ''}
                    onChange={(e) => update({ heading: { ...data.heading, [ln]: e.target.value } })}
                    placeholder={i === 2 ? 'Ghost style line' : `Line ${i + 1}`}
                    className="flex-1 bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none border-b border-white/5 pb-1"
                  />
                </div>
              ))}
            </div>

            {/* Blocks */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] text-white/30 uppercase tracking-widest">Content Blocks ({data.blocks.length})</p>
                <button onClick={addBlock} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all">
                  <FiPlus /> Add Block
                </button>
              </div>
              <div className="space-y-3">
                {data.blocks.map((b, i) => (
                  <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex gap-2">
                        <select
                          value={b.type || 'text'}
                          onChange={(e) => {
                            const type = e.target.value;
                            setBlock(i, { type, cloud: type === 'cloud' });
                          }}
                          className="bg-[#111] text-white text-[11px] rounded-lg px-2 py-1.5 border border-white/10 focus:outline-none"
                        >
                          <option value="text">Paragraph</option>
                          <option value="sub">Subheading</option>
                          <option value="cloud">Tech Cloud (3D globe)</option>
                        </select>
                        <label className="flex items-center gap-1.5 text-[10px] text-white/40 uppercase tracking-wider cursor-pointer">
                          <input type="checkbox" checked={b.home !== false} onChange={(e) => setBlock(i, { home: e.target.checked })} className="accent-[#ff6b1a]" />
                          Home
                        </label>
                        <label className="flex items-center gap-1.5 text-[10px] text-white/40 uppercase tracking-wider cursor-pointer">
                          <input type="checkbox" checked={b.about !== false} onChange={(e) => setBlock(i, { about: e.target.checked })} className="accent-[#ff6b1a]" />
                          About page
                        </label>
                      </div>
                      <button onClick={() => removeBlock(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
                        <FiTrash2 size={13} />
                      </button>
                    </div>
                    {b.type === 'cloud' ? (
                      <p className="text-[11px] text-white/30 border-t border-white/5 pt-2">Interactive 3D tech icon cloud — no text needed.</p>
                    ) : (
                      <textarea
                        value={b.content || ''}
                        onChange={(e) => setBlock(i, { content: e.target.value })}
                        rows={b.type === 'sub' ? 1 : 3}
                        placeholder={b.type === 'sub' ? 'Subheading text' : 'Paragraph text (supports *italic*, **bold** markup)'}
                        className="w-full bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none resize-none border-t border-white/5 pt-2"
                      />
                    )}
                  </div>
                ))}
                {data.blocks.length === 0 && (
                  <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-2xl p-8 text-center text-white/25 text-sm">No blocks yet.</div>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'tech' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Tech Skills ({data.tech.length})</p>
              <button onClick={addTech} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all">
                <FiPlus /> Add Tech
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.tech.map((t, i) => (
                <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-3 flex items-center gap-2">
                  <input
                    value={t.name}
                    onChange={(e) => setTech(i, { name: e.target.value })}
                    placeholder="Name"
                    className="flex-1 bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none min-w-0"
                  />
                  <select
                    value={t.icon || ''}
                    onChange={(e) => setTech(i, { icon: e.target.value })}
                    className="bg-[#111] text-white/70 text-[11px] rounded-lg px-2 py-1.5 border border-white/10 focus:outline-none max-w-[130px]"
                  >
                    <option value="">No icon</option>
                    {ICON_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                  <button onClick={() => removeTech(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors shrink-0">
                    <FiTrash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'experience' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Experience ({data.experience.length})</p>
              <button onClick={addExp} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all">
                <FiPlus /> Add
              </button>
            </div>
            <div className="space-y-3">
              {data.experience.map((e, i) => (
                <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      value={e.role}
                      onChange={(ev) => setExp(i, { role: ev.target.value })}
                      placeholder="Role (supports **bold** markup)"
                      className="flex-1 bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none"
                    />
                    <button onClick={() => removeExp(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                  <input
                    value={e.period}
                    onChange={(ev) => setExp(i, { period: ev.target.value })}
                    placeholder="Period e.g. July 2026 – Present"
                    className="w-full bg-transparent text-white/60 text-xs placeholder:text-white/15 focus:outline-none border-t border-white/5 pt-2"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'education' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] text-white/30 uppercase tracking-widest">Education ({data.education.length})</p>
              <button onClick={addEdu} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-white/5 text-white/50 hover:bg-[#ff6b1a]/10 hover:text-[#ff6b1a] border border-white/5 hover:border-[#ff6b1a]/20 transition-all">
                <FiPlus /> Add
              </button>
            </div>
            <div className="space-y-3">
              {data.education.map((e, i) => (
                <div key={i} className="bg-white/[0.03] border border-white/8 rounded-2xl p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      value={e.degree}
                      onChange={(ev) => setEdu(i, { degree: ev.target.value })}
                      placeholder="Degree"
                      className="flex-1 bg-transparent text-white text-sm placeholder:text-white/15 focus:outline-none"
                    />
                    <button onClick={() => removeEdu(i)} className="p-1.5 text-white/20 hover:text-red-400 transition-colors">
                      <FiTrash2 size={13} />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={e.school}
                      onChange={(ev) => setEdu(i, { school: ev.target.value })}
                      placeholder="School / College"
                      className="bg-transparent text-white/70 text-xs placeholder:text-white/15 focus:outline-none border-t border-white/5 pt-2"
                    />
                    <input
                      value={e.period}
                      onChange={(ev) => setEdu(i, { period: ev.target.value })}
                      placeholder="Period"
                      className="bg-transparent text-white/70 text-xs placeholder:text-white/15 focus:outline-none border-t border-white/5 pt-2"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
