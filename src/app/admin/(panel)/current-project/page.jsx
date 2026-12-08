'use client';
import { useState } from 'react';
import AgreementsTab from '@/components/admin/current-project/AgreementsTab';
import ProjectsTab from '@/components/admin/current-project/ProjectsTab';
import LeadsTab from '@/components/admin/current-project/LeadsTab';

const TABS = [
  { key: 'agreements', label: 'Make Agreement' },
  { key: 'projects', label: 'Projects' },
  { key: 'leads', label: 'Leads' },
];

export default function CurrentProjectPage() {
  const [tab, setTab] = useState('agreements');

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold mb-1">Current Project</h1>
        <p className="text-white/30 text-sm">Agreements, active projects & leads — all in one place.</p>
      </div>

      {/* tabs */}
      <div className="flex gap-2 mb-7 overflow-x-auto pb-1 -mx-1 px-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors ${
              tab === t.key
                ? 'bg-[#ff6b1a] text-black'
                : 'bg-white/5 text-white/40 hover:text-white hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'agreements' && <AgreementsTab />}
      {tab === 'projects' && <ProjectsTab />}
      {tab === 'leads' && <LeadsTab />}
    </div>
  );
}
