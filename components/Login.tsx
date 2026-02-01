
import React, { useState } from 'react';
import { User } from '../types';
import { APP_NAME } from '../constants';

type Props = { onLogin: (u: User) => void, users: User[] };

const styles = {
  page: {
    minHeight: '100vh',
    display: 'grid',
    placeItems: 'center',
    background: '#f6f7fb',
    padding: 16,
    color: '#111827',
  } as React.CSSProperties,
  card: {
    width: '100%',
    maxWidth: 520,
    background: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: 24,
    padding: 32,
    boxShadow: '0 20px 50px rgba(0,0,0,0.08)',
  } as React.CSSProperties,
  title: { margin: 0, fontSize: 24, fontWeight: 800, textAlign: 'center' } as React.CSSProperties,
  subtitle: { marginTop: 8, opacity: 0.6, fontSize: 14, textAlign: 'center', marginBottom: 32 } as React.CSSProperties,
  label: { display: 'block', marginTop: 20, fontSize: 13, fontWeight: 600, color: '#4b5563' } as React.CSSProperties,
  input: {
    width: '100%',
    marginTop: 6,
    padding: '14px 16px',
    borderRadius: 12,
    border: '1px solid #d1d5db',
    background: '#ffffff',
    color: '#111827',
    outline: 'none',
    fontSize: 16,
  } as React.CSSProperties,
  select: {
    width: '100%',
    marginTop: 6,
    padding: '14px 16px',
    borderRadius: 12,
    border: '1px solid #d1d5db',
    background: '#ffffff',
    color: '#111827',
    outline: 'none',
    fontSize: 16,
  } as React.CSSProperties,
  button: {
    marginTop: 32,
    width: '100%',
    padding: '14px 16px',
    borderRadius: 12,
    border: 'none',
    background: '#111827',
    color: '#ffffff',
    cursor: 'pointer',
    fontSize: 16,
    fontWeight: 600,
    transition: 'transform 0.1s ease',
  } as React.CSSProperties,
  buttonDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed',
  } as React.CSSProperties,
  error: {
    marginTop: 16,
    padding: '12px',
    borderRadius: 10,
    background: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#b91c1c',
    fontSize: 13,
    textAlign: 'center',
  } as React.CSSProperties,
};

export default function Login({ onLogin, users }: Props) {
  const [name, setName] = useState(users[0]?.name || '');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const submit = () => {
    const found = users.find(u => u.name === name && u.pin === pin);
    if (!found) {
      setErr('PIN incorrect');
      return;
    }
    setErr(null);
    onLogin({ id: found.id, name: found.name, role: found.role, pin: found.pin });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && pin.trim().length > 0) {
      submit();
    }
  };

  const canSubmit = pin.trim().length > 0;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: '#111827', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: 24 }}>€</span>
          </div>
        </div>
        <h2 style={styles.title}>{APP_NAME}</h2>
        <div style={styles.subtitle}>Accès sécurisé à votre gestion financière</div>

        <label style={styles.label}>Utilisateur</label>
        <select
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.select}
        >
          {users.map(u => (
            <option key={u.id} value={u.name}>
              {u.name} ({u.role === 'admin' ? 'Administrateur' : 'Consultation'})
            </option>
          ))}
        </select>

        <label style={styles.label}>Code PIN</label>
        <input
          type="password"
          inputMode="numeric"
          pattern="[0-9]*"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Entrez votre PIN"
          style={styles.input}
          autoFocus
        />

        {err ? <div style={styles.error}>{err}</div> : null}

        <button
          onClick={submit}
          disabled={!canSubmit}
          style={{ ...styles.button, ...(canSubmit ? {} : styles.buttonDisabled) }}
          onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.98)'}
          onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
        >
          Ouvrir la session
        </button>
      </div>
    </div>
  );
}
