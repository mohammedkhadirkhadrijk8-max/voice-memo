import React, { useState } from 'react';
import { Mic, Lock, User, Sparkles, AlertCircle } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please fill in both fields.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Direct call into login success handler via props
      await onLoginSuccess(username, password);
    } catch (err) {
      setError('Invalid system credentials. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (role) => {
    setUsername(role === 'student' ? 'Alex Carter' : 'Prof. Evelyn');
    setPassword('demopass123');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Orbs */}
      <div style={{
        position: 'absolute',
        width: '400px',
        height: '400px',
        background: 'var(--primary-glow)',
        filter: 'blur(100px)',
        top: '10%',
        left: '20%',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        width: '350px',
        height: '350px',
        background: 'var(--secondary-glow)',
        filter: 'blur(100px)',
        bottom: '10%',
        right: '25%',
        zIndex: 0
      }} />

      {/* Main Glass Panel Form */}
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '460px',
        padding: '40px',
        zIndex: 1,
        position: 'relative'
      }}>
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            padding: '14px',
            borderRadius: '16px',
            boxShadow: '0 0 25px var(--primary-glow)',
            marginBottom: '16px'
          }}>
            <Mic size={32} color="#fff" />
          </div>
          <h1 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', color: '#fff', fontWeight: 700 }}>
            AuraVoice
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '6px' }}>
            AI-Enhanced Voice Notes & Task Extraction
          </p>
        </div>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.2)',
            padding: '12px',
            borderRadius: '8px',
            color: 'var(--danger)',
            fontSize: '0.85rem',
            marginBottom: '20px'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Username / Name
            </label>
            <div style={{ position: 'relative' }}>
              <User size={16} color="var(--text-dark)" style={{ position: 'absolute', left: '16px', top: '15px' }} />
              <input
                type="text"
                className="glass-input"
                placeholder="Enter your name"
                style={{ paddingLeft: '44px' }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
              Secret Password Key
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} color="var(--text-dark)" style={{ position: 'absolute', left: '16px', top: '15px' }} />
              <input
                type="password"
                className="glass-input"
                placeholder="••••••••"
                style={{ paddingLeft: '44px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '14px', marginTop: '8px' }}
            disabled={loading}
          >
            {loading ? 'Entering Aura Space...' : 'Sign In To Workspace'}
            <Sparkles size={16} />
          </button>
        </form>

        {/* Quick Demo logins */}
        <div style={{ marginTop: '28px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '12px' }}>
            Or explore immediately with preset demo accounts
          </span>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={() => handleDemoLogin('student')}
              className="btn-glass"
              style={{ flexGrow: 1, padding: '10px', fontSize: '0.8rem', justifyContent: 'center' }}
            >
              Premium Student
            </button>
            <button
              onClick={() => handleDemoLogin('professor')}
              className="btn-glass"
              style={{ flexGrow: 1, padding: '10px', fontSize: '0.8rem', justifyContent: 'center' }}
            >
              Academic Instructor
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
