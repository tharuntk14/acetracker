'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Camera, ChevronRight, Loader2 } from 'lucide-react';
import { ROLE_OPTIONS } from '@/lib/constants';

function AceNgageLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginBottom: 32 }}>
      <svg width="64" height="56" viewBox="0 0 80 68" fill="none">
        <rect x="0" y="0" width="48" height="36" rx="8" fill="#00A5A8" opacity="0.9"/>
        <line x1="8" y1="12" x2="40" y2="12" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
        <line x1="8" y1="20" x2="32" y2="20" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
        <polygon points="12,36 12,46 24,36" fill="#00A5A8" opacity="0.9"/>
        <rect x="28" y="20" width="52" height="40" rx="8" fill="#F5821F" opacity="0.95"/>
        <text x="54" y="46" textAnchor="middle" fill="white" fontSize="22" fontFamily="sans-serif">👍</text>
        <polygon points="76,60 76,68 64,60" fill="#F5821F" opacity="0.95"/>
      </svg>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.04em', lineHeight: 1 }}>
          <span style={{ color: '#00A5A8' }}>ACE</span>
          <span style={{ color: '#F5821F' }}>N</span>
          <span style={{ color: '#F5821F' }}>GAGE</span>
        </div>
        <div style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', fontWeight: 700, marginTop: 4 }}>
          BETTER FEEDBACK · BETTER DECISIONS
        </div>
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName]   = useState('');
  const [dob, setDob]             = useState('');
  const [role, setRole]           = useState<typeof ROLE_OPTIONS[number]>('Analytics Team Member');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading]     = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  const [error, setError]         = useState('');

  useEffect(() => {
    const sb = createClient();
    sb.auth.getUser().then(async ({ data }) => {
      const u = data.user;
      if (!u) { router.replace('/login'); return; }
      const { data: profile } = await sb.from('profiles').select('full_name, role, date_of_birth, avatar_url').eq('id', u.id).single();
      if (profile) {
        setFullName(profile.full_name ?? u.user_metadata?.full_name ?? '');
        setRole((profile.role as typeof ROLE_OPTIONS[number]) ?? 'Analytics Team Member');
        setDob(profile.date_of_birth ?? '');
        setAvatarPreview(profile.avatar_url ?? '');
      } else {
        setFullName(u.user_metadata?.full_name ?? '');
      }
      setInitLoading(false);
    });
  }, [router]);

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!fullName.trim()) { setError('Please enter your full name.'); return; }
    setError('');
    setLoading(true);
    const sb = createClient();
    const { data: { user } } = await sb.auth.getUser();
    if (!user) { router.replace('/login'); return; }

    let avatarUrl = avatarPreview;

    if (avatarFile) {
      const ext  = avatarFile.name.split('.').pop();
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadErr } = await sb.storage.from('avatars').upload(path, avatarFile, { upsert: true });
      if (!uploadErr) {
        const { data: urlData } = sb.storage.from('avatars').getPublicUrl(path);
        avatarUrl = urlData.publicUrl;
      }
    }

    const { error: upsertErr } = await sb.from('profiles').upsert({
      id:            user.id,
      full_name:     fullName.trim(),
      role,
      date_of_birth: dob || null,
      avatar_url:    avatarUrl || null,
    }, { onConflict: 'id' });

    if (upsertErr) { setError(upsertErr.message); setLoading(false); return; }

    await sb.auth.updateUser({ data: { full_name: fullName.trim() } });
    router.replace('/dashboard');
  }

  if (initLoading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg-base)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={24} style={{ color: 'var(--accent)', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 20% 50%, rgba(0,165,168,0.06) 0%, transparent 60%), var(--bg-base)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <AceNgageLogo />

        <div style={{
          background: 'linear-gradient(135deg, rgba(0,165,168,0.06) 0%, rgba(255,255,255,0.01) 100%), var(--bg-surface)',
          border: '1px solid rgba(0,165,168,0.15)',
          borderRadius: 22,
          padding: '32px 28px',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 60px rgba(0,165,168,0.06)',
        }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
              Set up your profile
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>
              This takes 30 seconds — only once
            </div>
          </div>

          {/* Avatar upload */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 28 }}>
            <button
              onClick={() => fileRef.current?.click()}
              style={{
                width: 88, height: 88, borderRadius: '50%',
                background: avatarPreview ? 'transparent' : 'linear-gradient(135deg, var(--accent) 0%, #007d80 100%)',
                border: '3px solid rgba(0,165,168,0.3)',
                cursor: 'pointer', position: 'relative', overflow: 'hidden',
                boxShadow: '0 4px 24px var(--accent-glow)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
              }}
            >
              {avatarPreview
                ? <img src={avatarPreview} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <Camera size={24} color="white" />
              }
              <div style={{
                position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: 0, transition: 'opacity 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
              >
                <Camera size={18} color="white" />
              </div>
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
          </div>
          <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: -20, marginBottom: 24 }}>
            Tap to upload photo
          </div>

          {error && (
            <div style={{ background: 'var(--red-soft)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12.5, color: 'var(--red)' }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label">Full Name</label>
              <input
                type="text" className="input"
                placeholder="e.g. Rajesh Kumar"
                value={fullName} onChange={e => setFullName(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Date of Birth</label>
              <input
                type="date" className="input"
                value={dob} onChange={e => setDob(e.target.value)}
              />
            </div>

            <div>
              <label className="label">Your Role at AceNgage</label>
              {ROLE_OPTIONS.map(r => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  style={{
                    width: '100%', textAlign: 'left', padding: '12px 14px',
                    borderRadius: 10, border: '1px solid',
                    borderColor: role === r ? 'rgba(0,165,168,0.4)' : 'var(--border)',
                    background: role === r
                      ? 'linear-gradient(135deg, rgba(0,165,168,0.12) 0%, rgba(0,165,168,0.04) 100%)'
                      : 'var(--bg-elevated)',
                    color: role === r ? 'var(--accent)' : 'var(--text-secondary)',
                    cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600,
                    marginBottom: 8, transition: 'all 0.15s',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    boxShadow: role === r ? '0 0 16px rgba(0,165,168,0.1)' : 'none',
                  }}
                >
                  <span>{r === 'Analytics Team Lead' ? '⭐ ' : '👤 '}{r}</span>
                  {role === r && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)' }} />}
                </button>
              ))}
            </div>

            <button
              className="btn btn-primary"
              onClick={handleSave}
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '13px 0', fontSize: 14, marginTop: 8, opacity: loading ? 0.7 : 1 }}
            >
              {loading
                ? <Loader2 size={15} style={{ animation: 'spin 0.7s linear infinite' }} />
                : <ChevronRight size={15} />
              }
              {loading ? 'Saving…' : 'Continue to Dashboard'}
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
