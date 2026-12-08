import React, { useEffect, useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AdminLoginGateProps {
  brandName: string;
  onExitAdmin: () => void;
  children: (auth: { userEmail: string | null; onLogout: (() => void) | null }) => React.ReactNode;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({
  brandName,
  onExitAdmin,
  children,
}) => {
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setChecking(false);
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setUserEmail(data.session?.user?.email ?? null);
      setChecking(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (!isSupabaseConfigured) {
    return <>{children({ userEmail: null, onLogout: null })}</>;
  }

  if (checking) {
    return (
      <div className="admin-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--ink-muted)' }}>Đang kiểm tra phiên đăng nhập Admin...</p>
      </div>
    );
  }

  if (userEmail) {
    const handleLogout = () => {
      void supabase?.auth.signOut();
    };
    return <>{children({ userEmail, onLogout: handleLogout })}</>;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setSubmitting(false);
    if (error) {
      const msg = error.message || '';
      if (msg.toLowerCase().includes('email not confirmed')) {
        setErrorMsg(
          'Tài khoản chưa được xác nhận Email. Vào Supabase → Authentication → Users, xóa user cũ và tạo lại có bật "Auto Confirm User".'
        );
      } else {
        setErrorMsg(`Không thể đăng nhập: ${msg || 'Email hoặc mật khẩu không đúng.'}`);
      }
    }
  };

  return (
    <div
      className="admin-shell"
      style={{ alignItems: 'center', justifyContent: 'center', padding: '24px' }}
    >
      <div
        className="admin-card"
        style={{ width: '100%', maxWidth: '420px', marginBottom: 0, padding: '28px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Lock size={16} color="var(--accent)" />
          <span className="eyebrow">Quản trị nội dung online</span>
        </div>

        <h1 className="admin-card-title" style={{ marginBottom: '6px' }}>
          Đăng nhập — {brandName}
        </h1>
        <p className="admin-card-desc" style={{ marginBottom: '20px' }}>
          Chỉ nhân sự được cấp tài khoản Admin mới có quyền chỉnh sửa website.
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="form-field">
            <label className="form-label">Email Admin</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@studio.vn"
              autoFocus
            />
          </div>

          <div className="form-field">
            <label className="form-label">Mật khẩu</label>
            <input
              type="password"
              required
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {errorMsg && (
            <div
              style={{
                fontSize: '13px',
                color: 'var(--danger)',
                background: 'var(--danger-soft)',
                padding: '9px 12px',
                borderRadius: '4px',
              }}
            >
              {errorMsg}
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập trang quản trị'}
          </button>

          <button type="button" className="btn" onClick={onExitAdmin}>
            <ArrowLeft size={14} /> Quay lại trang công khai
          </button>
        </form>
      </div>
    </div>
  );
};
