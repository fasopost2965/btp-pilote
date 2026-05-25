import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { colors, spacing, typography } from '../styles/tokens';

export function LoginScreen() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch {
      setError('Email ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.screen}>
      <div style={styles.card}>
        <h1 style={styles.logo}>🏗️ BTP Pilote</h1>
        <p style={styles.tagline}>Journal de chantier terrain</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label htmlFor="login-email" style={styles.label}>Email</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="chef@entreprise.ma"
              required
              autoComplete="email"
              style={styles.input}
            />
          </div>

          <div style={styles.field}>
            <label htmlFor="login-password" style={styles.label}>Mot de passe</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              style={styles.input}
            />
          </div>

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  screen: {
    minHeight:       '100vh',
    backgroundColor: '#1E3A5F',
    display:         'flex',
    alignItems:      'center',
    justifyContent:  'center',
    padding:         spacing.md,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius:    16,
    padding:         '32px 24px',
    width:           '100%',
    maxWidth:        400,
    boxShadow:       '0 8px 32px rgba(0,0,0,0.18)',
  },
  logo: {
    fontSize:   28,
    fontWeight: 700,
    color:      '#1E3A5F',
    textAlign:  'center' as const,
    marginBottom: 4,
  },
  tagline: {
    textAlign:    'center' as const,
    color:        colors.textMuted,
    fontSize:     typography.sizeSM,
    marginBottom: spacing.lg,
  },
  form: {
    display:       'flex',
    flexDirection: 'column' as const,
    gap:           spacing.md,
  },
  field: {
    display:       'flex',
    flexDirection: 'column' as const,
    gap:           4,
  },
  label: {
    fontSize:   typography.sizeSM,
    fontWeight: 600,
    color:      '#334155',
  },
  input: {
    padding:      '12px 14px',
    borderRadius: 8,
    border:       '1.5px solid #CBD5E1',
    fontSize:     typography.sizeMD,
    outline:      'none',
    width:        '100%',
  },
  error: {
    color:     colors.danger,
    fontSize:  typography.sizeSM,
    textAlign: 'center' as const,
  },
  btn: {
    padding:         '14px',
    borderRadius:    10,
    backgroundColor: '#1E3A5F',
    color:           '#fff',
    fontSize:        typography.sizeMD,
    fontWeight:      700,
    border:          'none',
    cursor:          'pointer',
    marginTop:       spacing.sm,
  },
};
