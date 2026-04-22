'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, FileText, Archive, LogOut, X, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/reports',   label: 'Reports',   icon: FileText },
  { href: '/analytics', label: 'Analytics', icon: Archive },
];

function AceNgageLogo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {/* Speech bubble icon */}
      <svg width="32" height="28" viewBox="0 0 40 34" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="24" height="18" rx="4" fill="#00A5A8" opacity="0.9"/>
        <line x1="4" y1="6" x2="20" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <line x1="4" y1="10" x2="16" y2="10" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        <polygon points="6,18 6,23 12,18" fill="#00A5A8" opacity="0.9"/>
        <rect x="14" y="10" width="26" height="20" rx="4" fill="#F5821F" opacity="0.95"/>
        <text x="27" y="24" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" fontFamily="sans-serif">👍</text>
        <polygon points="38,30 38,34 32,30" fill="#F5821F" opacity="0.95"/>
      </svg>
      <div>
        <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
          <span style={{ color: '#00A5A8' }}>ACE</span>
          <span style={{ color: '#F5821F' }}>N</span>
          <span style={{ color: '#F5821F' }}>GAGE</span>
        </div>
        <div style={{ fontSize: 8.5, color: 'var(--text-muted)', letterSpacing: '0.04em', fontWeight: 600, marginTop: 1 }}>
          BETTER FEEDBACK · BETTER DECISIONS
        </div>
      </div>
    </div>
  );
}

interface SidebarProps { onClose?: () => void; }

export default function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();
  const router   = useRouter();
  const [userName, setUserName]   = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [initials, setInitials]   = useState('?');
  const [role, setRole]           = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    const sb = createClient();
    sb.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) return;
      const name = u.user_metadata?.full_name || u.email?.split('@')[0] || 'User';
      setUserName(name);
      setUserEmail(u.email ?? '');
      setInitials(name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase() || '?');

      const { data: profile } = await sb
        .from('profiles')
        .select('role, avatar_url, full_name')
        .eq('id', u.id)
        .single();
      if (profile) {
        setRole(profile.role ?? '');
        setAvatarUrl(profile.avatar_url ?? '');
        if (profile.full_name) {
          setUserName(profile.full_name);
          setInitials(profile.full_name.split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase());
        }
      }
    });
  }, []);

  async function handleLogout() {
    const sb = createClient();
    await sb.auth.signOut();
    router.replace('/login');
  }

  const isLead = role === 'Analytics Team Lead';

  return (
    <aside style={{
      width: 228, minHeight: '100%',
      background: 'linear-gradient(180deg, var(--bg-surface) 0%, rgba(0,165,168,0.03) 100%)',
      borderRight: '1px solid var(--border-subtle)',
      display: 'flex', flexDirection: 'column',
      padding: '18px 12px', gap: 3, flexShrink: 0,
    }}>
      {/* Brand */}
      <div style={{ padding: '0 4px 18px', borderBottom: '1px solid var(--border-subtle)', marginBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <AceNgageLogo />
          {onClose && (
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4 }}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Nav label */}
      <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--text-muted)', padding: '0 6px 6px', textTransform: 'uppercase' }}>
        Navigation
      </div>

      {/* Nav links */}
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`sidebar-link${pathname.startsWith(href) ? ' active' : ''}`}
          onClick={onClose}
        >
          <Icon size={15} strokeWidth={2.2} style={{ flexShrink: 0 }} />
          {label}
        </Link>
      ))}

      <div style={{ flex: 1 }} />

      {/* Role badge */}
      {role && (
        <div style={{ padding: '0 4px', marginBottom: 8 }}>
          <span className={isLead ? 'badge badge-accent' : 'badge badge-muted'} style={{ fontSize: 10, width: '100%', justifyContent: 'center' }}>
            {isLead ? '⭐ Team Lead' : '👤 Team Member'}
          </span>
        </div>
      )}

      {/* Profile link */}
      <Link
        href="/onboarding"
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 11px', borderRadius: 10, marginBottom: 4,
          background: 'transparent', border: '1px solid transparent',
          cursor: 'pointer', color: 'var(--text-muted)', fontFamily: 'inherit',
          fontSize: 13, fontWeight: 600, transition: 'all 0.14s', textDecoration: 'none',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background = 'var(--bg-elevated)';
          (e.currentTarget as HTMLElement).style.color = 'var(--text-primary)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background = 'transparent';
          (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
        }}
      >
        <User size={14} strokeWidth={2} />
        Edit Profile
      </Link>

      {/* Logout */}
      <button
        onClick={handleLogout}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '8px 11px', borderRadius: 10, marginBottom: 10,
          background: 'transparent', border: '1px solid transparent',
          cursor: 'pointer', color: 'var(--text-muted)', fontFamily: 'inherit',
          fontSize: 13, fontWeight: 600, transition: 'all 0.14s', width: '100%',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,0.08)';
          (e.currentTarget as HTMLElement).style.color = 'var(--red)';
          (e.currentTarget as HTMLElement).style.borderColor = 'rgba(248,113,113,0.15)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.background = 'transparent';
          (e.currentTarget as HTMLElement).style.color = 'var(--text-muted)';
          (e.currentTarget as HTMLElement).style.borderColor = 'transparent';
        }}
      >
        <LogOut size={14} strokeWidth={2} />
        Sign Out
      </button>

      {/* User pill */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,165,168,0.08) 0%, rgba(255,255,255,0.02) 100%)',
        border: '1px solid rgba(0,165,168,0.15)',
        borderRadius: 12, padding: '10px 12px',
        display: 'flex', alignItems: 'center', gap: 9,
      }}>
        {avatarUrl ? (
          <img src={avatarUrl} alt="avatar" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid rgba(0,165,168,0.3)' }} />
        ) : (
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent) 0%, #007d80 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 12, fontWeight: 800, color: '#fff', flexShrink: 0,
            letterSpacing: '-0.02em', boxShadow: '0 2px 8px var(--accent-glow)',
          }}>
            {initials}
          </div>
        )}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {userName || '…'}
          </div>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {userEmail}
          </div>
        </div>
      </div>
    </aside>
  );
}
