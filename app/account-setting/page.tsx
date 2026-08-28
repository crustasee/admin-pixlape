'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import AdminLayout from '@/components/AdminLayout';
import Toast from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import {
  ShieldCheck,
  Key,
  Copy,
  Check,
  RefreshCw,
} from 'lucide-react';
import { useTeam, TeamMember } from '@/lib/db';

export default function AccountSettingPage() {
  const teamMembers: TeamMember[] = useTeam();
  const [apiKey, setApiKey] = useState('pxl_live_894f29a0e1c243bb89c1');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'team' | 'security'>('profile');
  const { toasts, addToast, dismissToast } = useToast();

  const adminUser: TeamMember = teamMembers[0] || {
    id: 'brandon-herera',
    name: 'Brandon Herera',
    role: 'DEVELOPER + ART DIRECTION',
    avatar: '/img/Icontemp1.svg',
    bio: 'Developer and art director for the PIXLape project since 1999.',
    experienceYears: 12,
    joinedYear: 1999,
    skills: ['C++', 'Next.js', 'Pixel Art', 'WebGL', 'UI/UX Architecture'],
    resume: {
      education: 'B.S. Computer Science & Visual Arts',
      specialty: 'Retro Graphics & Vault Engine Architecture',
      projectsCount: 24,
      highlights: [],
    },
    socials: {
      email: 'brandon@pixlape.com',
    },
  };

  const handleCopyKey = () => {
    navigator.clipboard?.writeText(apiKey);
    setCopied(true);
    addToast('success', 'COPIED TO CLIPBOARD', 'Vault API token copied.');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateKey = () => {
    const newKey = `pxl_live_${Math.random().toString(36).substring(2, 12)}${Math.random().toString(36).substring(2, 12)}`;
    setApiKey(newKey);
    addToast('info', 'API KEY ROTATED', 'Previous token revoked and new secret key generated.');
  };

  return (
    <AdminLayout
      title="ADMIN ACCOUNT & SECURITY SETTINGS"
      subtitle="Manage vault administrator credentials, permissions, API access keys, and team roles from lib/db."
      breadcrumbs={[{ label: 'ACCOUNT SETTING' }]}
    >
      <Toast toasts={toasts} onDismiss={dismissToast} />

      {/* Profile Header Hero */}
      <div className="bg-white border border-black-primary rounded-md p-6 mb-6 font-mono">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-black-primary pb-5 mb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded border border-black-primary bg-white p-2 flex items-center justify-center shrink-0">
              <Image
                src={adminUser.avatar || '/img/Icontemp1.svg'}
                alt={adminUser.name}
                width={44}
                height={44}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-black-primary">
                  {adminUser.name}
                </h2>
                <span className="text-[10px] px-3 py-0.5 bg-green-200 text-green-600 border border-green-600 rounded-md font-bold">
                  ROOT ADMIN
                </span>
              </div>
              <p className="text-xs text-black-secondary mt-0.5">{adminUser.role}</p>
              <span className="text-[10px] text-black-secondary font-mono">
                Member since {adminUser.joinedYear} • {adminUser.experienceYears} Years Exp
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <span className="px-3 py-1 bg-border border border-black-primary rounded-lg text-xs text-black-secondary flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>2FA ACTIVE</span>
            </span>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="flex items-center gap-2 border-border pb-3 mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
              activeTab === 'profile'
                ? 'bg-black-secondary text-white'
                : 'text-black-secondary hover:bg-surface'
            }`}
          >
            ADMIN PROFILE
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('security')}
            className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
              activeTab === 'security'
                ? 'bg-black-secondary text-white'
                : 'text-black-secondary hover:bg-surface'
            }`}
          >
            API KEYS & TOKENS
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('team')}
            className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
              activeTab === 'team'
                ? 'bg-black-secondary text-white'
                : 'text-black-secondary hover:bg-surface'
            }`}
          >
            TEAM DIRECTORY ({teamMembers.length})
          </button>
        </div>

        {/* Tab 1: Profile */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="flex flex-col gap-3">
              <h4 className="font-bold text-sm uppercase text-black-primary border-b border-border pb-1">
                Bio & Background
              </h4>
              <p className="p-3 bg-surface rounded border border-border text-black-secondary leading-relaxed">
                {adminUser.bio}
              </p>

              <div className="mt-2">
                <span className="font-bold text-black-secondary block mb-1">TECHNICAL SKILLS</span>
                <div className="flex flex-wrap gap-1.5">
                  {adminUser.skills.map((s: string) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 bg-white border border-black-primary rounded text-[11px] font-bold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <h4 className="font-bold text-sm uppercase text-black-primary border-b border-border pb-1">
                System Credentials
              </h4>
              <div className="space-y-2">
                <div className="p-2.5 bg-surface rounded border border-border flex justify-between items-center">
                  <span className="text-black-secondary">Email:</span>
                  <span className="font-bold text-black-primary">{adminUser.socials?.email || 'brandon@pixlape.com'}</span>
                </div>
                <div className="p-2.5 bg-surface rounded border border-border flex justify-between items-center">
                  <span className="text-black-secondary">Education:</span>
                  <span className="font-bold text-black-primary">{adminUser.resume?.education}</span>
                </div>
                <div className="p-2.5 bg-surface rounded border border-border flex justify-between items-center">
                  <span className="text-black-secondary">Projects Managed:</span>
                  <span className="font-bold text-black-primary">
                    {adminUser.resume?.projectsCount} Vault Releases
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Security & API Keys */}
        {activeTab === 'security' && (
          <div className="flex flex-col gap-5 text-xs">
            <div className="p-4 bg-surface border border-black-primary rounded-md">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-xs uppercase flex items-center gap-4">
                  <Key className="w-4 h-4 text-emerald-600" />
                  PIXLApe Live Master Access Key
                </span>
                <span className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded font-bold">
                  ACTIVE
                </span>
              </div>
              <p className="text-[11px] text-black-secondary mb-3">
                Used by pixlape-vault backend to verify asset permissions and deploy webhooks.
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={apiKey}
                  className="flex-1 p-2 border border-black-primary rounded-md bg-white font-mono text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="p-1.5 bg-border pixel-shadow-sm text-black-secondary hover:scale-95 rounded-md border border-black-primary cursor-pointer flex items-center gap-2 text-xs font-bold"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'COPIED' : 'COPY'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleGenerateKey}
                  className="p-2 bg-white border border-black-primary pixel-shadow-sm hover:scale-95 rounded-md cursor-pointer flex items-center gap-1 text-xs font-bold"
                  title="Rotate Key"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Team Directory */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamMembers.map((member: TeamMember) => (
              <div
                key={member.id}
                className="p-4 bg-surface border border-black-primary rounded flex items-start gap-3"
              >
                <div className="w-10 h-10 rounded border border-black-primary bg-white p-1 flex items-center justify-center shrink-0">
                  <Image
                    src={member.avatar || '/img/Icontemp1.svg'}
                    alt={member.name}
                    width={28}
                    height={28}
                  />
                </div>
                <div>
                  <span className="font-bold text-xs text-black-primary block">{member.name}</span>
                  <span className="text-[10px] text-emerald-700 font-bold block">{member.role}</span>
                  <p className="text-[11px] text-black-secondary mt-1 line-clamp-2">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
