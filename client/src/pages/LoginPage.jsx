import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Ako je vec ulogovan, preusmeri
  useEffect(() => {
    if (user) {
      const redirect = location.state?.from?.pathname || (user.role === 'admin' ? '/admin' : '/');
      navigate(redirect, { replace: true });
    }
  }, [user, navigate, location]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const result = await login(email, password);

    if (!result.success) {
      setErrorMsg(result.error || 'Došlo je do greške pri prijavi.');
      setSubmitting(false);
    }
  };

  return (
    <div className="container fade-in" style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '80vh',
      padding: '40px 20px'
    }}>
      <div className="glass" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '40px',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)'
      }}>
        <h2 style={{
          fontFamily: 'var(--font-headings)',
          fontSize: '2rem',
          textAlign: 'center',
          marginBottom: '10px',
          color: 'var(--color-primary)'
        }}>
          Dobrodošli Nazad
        </h2>
        <p style={{
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          fontSize: '0.9rem',
          marginBottom: '30px'
        }}>
          Prijavite se na svoj nalog kako biste nastavili kupovinu.
        </p>

        {errorMsg && (
          <div style={{
            backgroundColor: 'rgba(230, 57, 70, 0.1)',
            color: 'var(--color-danger)',
            padding: '12px',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            fontSize: '0.9rem',
            borderLeft: '4px solid var(--color-danger)'
          }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="email" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
              Email adresa
            </label>
            <input
              type="email"
              id="email"
              placeholder="unesite@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '0.95rem',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-dark)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="password" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
              Lozinka
            </label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '0.95rem',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-dark)',
                outline: 'none',
                transition: 'border-color var(--transition-fast)'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{
              padding: '12px',
              fontSize: '1rem',
              marginTop: '10px',
              border: 'none',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1
            }}
          >
            {submitting ? 'Prijavljivanje...' : 'Prijavi se'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '30px',
          fontSize: '0.9rem',
          color: 'var(--color-text-muted)'
        }}>
          Nemate nalog?{' '}
          <Link to="/registracija" style={{
            color: 'var(--color-accent)',
            fontWeight: '600',
            textDecoration: 'underline'
          }}>
            Registrujte se ovde
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
