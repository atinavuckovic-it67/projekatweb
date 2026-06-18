import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="home-page fade-in" style={{ paddingBottom: '50px' }}>
      {/* Hero sekcija */}
      <section style={{
        background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%)',
        color: '#fff',
        padding: '100px 0',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <h1 style={{
            fontSize: '3.5rem',
            fontFamily: 'var(--font-headings)',
            fontWeight: 800,
            color: '#fff',
            marginBottom: '20px'
          }}>
            Pronađite Svoj Stil
          </h1>
          <p style={{
            fontSize: '1.2rem',
            maxWidth: '600px',
            margin: '0 auto 30px auto',
            color: 'var(--color-text-muted)'
          }}>
            Najnoviji modeli odeće i modnih dodataka po najboljim cenama. Kupujte online, brzo i sigurno.
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
            <Link to="/proizvodi" className="btn btn-primary" style={{ fontSize: '1rem', padding: '12px 30px' }}>
              Istraži Kolekciju
            </Link>
            <Link to="/prijava" className="btn btn-secondary" style={{ fontSize: '1rem', padding: '12px 30px' }}>
              Prijavi Se
            </Link>
          </div>
        </div>
        
        {/* Pozadinski dekorativni krugovi */}
        <div style={{
          position: 'absolute',
          top: '-100px',
          right: '-100px',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'rgba(233, 69, 96, 0.1)',
          filter: 'blur(50px)'
        }}></div>
      </section>

      {/* Istaknuto */}
      <section className="container" style={{ marginTop: '50px' }}>
        <h2 style={{
          textAlign: 'center',
          fontFamily: 'var(--font-headings)',
          fontSize: '2rem',
          marginBottom: '30px',
          color: 'var(--color-primary)'
        }}>
          Istaknute Kategorije
        </h2>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px'
        }}>
          {/* Kategorija 1 */}
          <div className="glass" style={{
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-md)',
            transition: 'transform var(--transition-normal)'
          }}>
            <div className="img-placeholder" style={{ marginBottom: '20px' }}>
              <span>Slika projekta - Muško</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-headings)', marginBottom: '10px' }}>Muška Kolekcija</h3>
            <Link to="/proizvodi?gender=Mu%C5%A1ko" className="btn btn-outline" style={{ width: '100%' }}>Pogledaj</Link>
          </div>

          {/* Kategorija 2 */}
          <div className="glass" style={{
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-md)'
          }}>
            <div className="img-placeholder" style={{ marginBottom: '20px' }}>
              <span>Slika projekta - Žensko</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-headings)', marginBottom: '10px' }}>Ženska Kolekcija</h3>
            <Link to="/proizvodi?gender=%C5%BDensko" className="btn btn-outline" style={{ width: '100%' }}>Pogledaj</Link>
          </div>

          {/* Kategorija 3 */}
          <div className="glass" style={{
            padding: '30px',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            boxShadow: 'var(--shadow-md)'
          }}>
            <div className="img-placeholder" style={{ marginBottom: '20px' }}>
              <span>Slika projekta - Modni Dodaci</span>
            </div>
            <h3 style={{ fontFamily: 'var(--font-headings)', marginBottom: '10px' }}>Modni Dodaci</h3>
            <Link to="/proizvodi?category=Aksesori" className="btn btn-outline" style={{ width: '100%' }}>Pogledaj</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
