import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@context/AuthContext';
import { ROUTES } from '@constants/routes';
import { apiLogin } from '@network/apiCalls';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const raw = await apiLogin({ username, password }) as any;
      login({
        token: raw.token,
        userId: raw.userId ?? raw.user_id ?? '',
        username: raw.username,
      });
      navigate(ROUTES.CHAT, { replace: true });
    } catch {
      setError('Invalid username or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className='relative flex h-dvh w-dvw items-center justify-center overflow-hidden'
      style={{ background: '#f5f0e8' }}
    >
      {/* Decorative background blobs */}
      <div
        className='pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full opacity-40'
        style={{ background: 'radial-gradient(circle, #e8d5c0 0%, transparent 70%)' }}
      />
      <div
        className='pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full opacity-30'
        style={{ background: 'radial-gradient(circle, #d4a88c 0%, transparent 70%)' }}
      />
      <div
        className='pointer-events-none absolute top-1/3 right-1/4 h-48 w-48 rounded-full opacity-20'
        style={{ background: 'radial-gradient(circle, #c49779 0%, transparent 70%)' }}
      />

      {/* Thin decorative lines */}
      <div className='pointer-events-none absolute inset-0'>
        <div
          className='absolute top-0 left-0 h-px w-full opacity-20'
          style={{ background: 'linear-gradient(90deg, transparent, #d4a88c, transparent)' }}
        />
        <div
          className='absolute bottom-0 left-0 h-px w-full opacity-20'
          style={{ background: 'linear-gradient(90deg, transparent, #d4a88c, transparent)' }}
        />
      </div>

      {/* Card */}
      <div
        className='relative z-10 w-full max-w-md mx-4 rounded-3xl p-10 shadow-2xl'
        style={{
          background: 'rgba(255,255,255,0.72)',
          backdropFilter: 'blur(20px)',
          border: '0.8px solid rgba(212,168,140,0.3)',
          boxShadow: '0 32px 80px rgba(90,60,30,0.12), 0 8px 24px rgba(90,60,30,0.06)',
        }}
      >
        {/* Brand header */}
        <div className='mb-10 text-center'>
          {/* Decorative icon */}
          <div
            className='mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl'
            style={{ background: 'linear-gradient(135deg, #e8d5c0, #d4a88c)' }}
          >
            <svg width='26' height='26' viewBox='0 0 24 24' fill='none'>
              <path
                d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z'
                fill='rgba(90,60,30,0.7)'
              />
            </svg>
          </div>

          <h1
            className='font-playfair text-3xl font-light tracking-wide'
            style={{ color: '#3a2e28', letterSpacing: '0.02em' }}
          >
            Fash<span style={{ color: '#d4a88c', fontStyle: 'italic' }}>Nova</span>
          </h1>
          <p
            className='mt-2 text-xs tracking-widest uppercase'
            style={{ color: '#a39a95', letterSpacing: '0.18em' }}
          >
            AI Fashion Studio
          </p>

          {/* Decorative rule */}
          <div className='mx-auto mt-5 flex items-center gap-3' style={{ width: '180px' }}>
            <div className='h-px flex-1' style={{ background: '#d8ccbd' }} />
            <div className='h-1 w-1 rounded-full' style={{ background: '#d4a88c' }} />
            <div className='h-px flex-1' style={{ background: '#d8ccbd' }} />
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className='flex flex-col gap-5'>
          {/* Username */}
          <div className='flex flex-col gap-1.5'>
            <label
              className='text-xs font-medium tracking-widest uppercase'
              style={{ color: '#a39a95', letterSpacing: '0.14em' }}
            >
              Username
            </label>
            <input
              type='text'
              autoComplete='username'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder='admin01'
              required
              style={{
                background: 'rgba(245,240,232,0.6)',
                border: '0.8px solid #d8ccbd',
                borderRadius: '12px',
                padding: '13px 16px',
                fontSize: '14px',
                color: '#3a2e28',
                outline: 'none',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.border = '0.8px solid #d4a88c';
                e.target.style.boxShadow = '0 0 0 3px rgba(212,168,140,0.15)';
                e.target.style.background = 'rgba(255,255,255,0.9)';
              }}
              onBlur={(e) => {
                e.target.style.border = '0.8px solid #d8ccbd';
                e.target.style.boxShadow = 'none';
                e.target.style.background = 'rgba(245,240,232,0.6)';
              }}
            />
          </div>

          {/* Password */}
          <div className='flex flex-col gap-1.5'>
            <label
              className='text-xs font-medium tracking-widest uppercase'
              style={{ color: '#a39a95', letterSpacing: '0.14em' }}
            >
              Password
            </label>
            <input
              type='password'
              autoComplete='current-password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder='••••••••'
              required
              style={{
                background: 'rgba(245,240,232,0.6)',
                border: '0.8px solid #d8ccbd',
                borderRadius: '12px',
                padding: '13px 16px',
                fontSize: '14px',
                color: '#3a2e28',
                outline: 'none',
                transition: 'all 0.2s ease',
              }}
              onFocus={(e) => {
                e.target.style.border = '0.8px solid #d4a88c';
                e.target.style.boxShadow = '0 0 0 3px rgba(212,168,140,0.15)';
                e.target.style.background = 'rgba(255,255,255,0.9)';
              }}
              onBlur={(e) => {
                e.target.style.border = '0.8px solid #d8ccbd';
                e.target.style.boxShadow = 'none';
                e.target.style.background = 'rgba(245,240,232,0.6)';
              }}
            />
          </div>

          {/* Error */}
          {error && (
            <div
              className='rounded-xl px-4 py-3 text-xs'
              style={{
                background: 'rgba(180,60,60,0.08)',
                border: '0.8px solid rgba(180,60,60,0.2)',
                color: '#9b4448',
              }}
            >
              {error}
            </div>
          )}

          {/* Submit button */}
          <button
            type='submit'
            disabled={loading}
            className='mt-1 w-full rounded-xl py-3.5 text-sm font-medium tracking-wide transition-all duration-200'
            style={{
              background: loading
                ? '#e0cfc0'
                : 'linear-gradient(135deg, #d4a88c 0%, #c49779 100%)',
              color: loading ? '#a39a95' : '#fff',
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              letterSpacing: '0.06em',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(196,151,121,0.35)',
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                (e.target as HTMLButtonElement).style.transform = 'translateY(-1px)';
                (e.target as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(196,151,121,0.45)';
              }
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLButtonElement).style.transform = 'translateY(0)';
              (e.target as HTMLButtonElement).style.boxShadow = loading
                ? 'none'
                : '0 4px 16px rgba(196,151,121,0.35)';
            }}
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {/* Hint credentials */}
        <div className='mt-8 flex items-center justify-center gap-2'>
          <div className='h-px flex-1' style={{ background: '#e8e0d4' }} />
          <div className='h-px flex-1' style={{ background: '#e8e0d4' }} />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;