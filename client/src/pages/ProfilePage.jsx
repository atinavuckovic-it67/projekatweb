import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import { IconClipboard, IconSettings } from '../components/common/Icons';
import './ProfilePage.css';

function ProfilePage() {
  const { userInfo, updateUserInfo } = useAuth();
  const [name, setName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      setError('Lozinke se ne podudaraju.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const payload = { name, email };
      if (password) payload.password = password;
      const { data } = await API.put('/auth/profile', payload);
      updateUserInfo(data);
      setMessage('Profil uspješno ažuriran!');
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Greška pri ažuriranju profila.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page fade-in">
      <div className="container">
        <h1>Moj profil</h1>

        <div className="profile-layout">
          {/* Sidebar */}
          <div className="profile-sidebar">
            <div className="profile-avatar">
              {userInfo?.name?.charAt(0).toUpperCase() || 'K'}
            </div>
            <h3>{userInfo?.name}</h3>
            <p className="profile-email">{userInfo?.email}</p>
            {userInfo?.isAdmin && (
              <span className="admin-badge">Administrator</span>
            )}
            <div className="profile-links">
              <Link to="/moje-porudzbine" className="profile-link">
                <IconClipboard size={15} /> Moje porudžbine
              </Link>
              {userInfo?.isAdmin && (
                <Link to="/admin" className="profile-link admin-link">
                  <IconSettings size={15} /> Admin panel
                </Link>
              )}
            </div>
          </div>

          {/* Form */}
          <div className="profile-form-card">
            <h2>Uredi profil</h2>

            {message && <div className="profile-success">{message}</div>}
            {error && <div className="profile-error">{error}</div>}

            <form onSubmit={handleSubmit} className="profile-form">
              <div className="form-group">
                <label>Ime i prezime</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email adresa</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-divider">
                <span>Promjena lozinke (opciono)</span>
              </div>
              <div className="form-group">
                <label>Nova lozinka</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ostavite prazno ako ne mijenjate"
                />
              </div>
              <div className="form-group">
                <label>Potvrda lozinke</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ponovite novu lozinku"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Čuvanje...' : 'Sačuvaj promjene'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
