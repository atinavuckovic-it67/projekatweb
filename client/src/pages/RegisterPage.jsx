import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const RegisterPage = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      return setErrorMsg('Lozinke se ne poklapaju');
    }

    if (password.length < 6) {
      return setErrorMsg('Lozinka mora imati najmanje 6 karaktera');
    }

    setSubmitting(true);

    const result = await register(firstName, lastName, email, password);

    if (!result.success) {
      setErrorMsg(result.error || 'Došlo je do greške pri registraciji.');
      setSubmitting(false);
    }
  };

  return (
    <div className="container fade-in" style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '90vh',
      padding: '40px 20px'
    }}>
      <div className="glass" style={{
        width: '100%',
        maxWidth: '460px',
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
          Kreirajte Nalog
        </h2>
        <p style={{
          textAlign: 'center',
          color: 'var(--color-text-muted)',
          fontSize: '0.9rem',
          marginBottom: '30px'
        }}>
          Registrujte se i uživajte u pogodnostima brze online kupovine.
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

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 180px' }}>
              <label htmlFor="firstName" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
                Ime
              </label>
              <input
                type="text"
                id="firstName"
                placeholder="Petar"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text-dark)',
                  outline: 'none'
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: '1 1 180px' }}>
              <label htmlFor="lastName" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
                Prezime
              </label>
              <input
                type="text"
                id="lastName"
                placeholder="Petrović"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)',
                  fontSize: '0.95rem',
                  backgroundColor: 'var(--color-bg)',
                  color: 'var(--color-text-dark)',
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="email" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
              Email adresa
            </label>
            <input
              type="email"
              id="email"
              placeholder="petar.petrovic@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '0.95rem',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-dark)',
                outline: 'none'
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
              placeholder="najmanje 6 karaktera"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '0.95rem',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-dark)',
                outline: 'none'
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="confirmPassword" style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-text-dark)' }}>
              Potvrdite lozinku
            </label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="ponovite lozinku"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                fontSize: '0.95rem',
                backgroundColor: 'var(--color-bg)',
                color: 'var(--color-text-dark)',
                outline: 'none'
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
              marginTop: '15px',
              border: 'none',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.7 : 1
            }}
          >
            {submitting ? 'Kreiranje naloga...' : 'Registrujte se'}
          </button>
        </form>

        <div style={{
          textAlign: 'center',
          marginTop: '30px',
          fontSize: '0.9rem',
          color: 'var(--color-text-muted)'
        }}>
          Već imate nalog?{' '}
          <Link to="/prijava" style={{
            color: 'var(--color-accent)',
            fontWeight: '600',
            textDecoration: 'underline'
          }}>
            Prijavite se ovde
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
