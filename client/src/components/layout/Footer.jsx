import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: 'var(--color-primary)',
      color: 'var(--color-text-light)',
      padding: '40px 0 20px 0',
      marginTop: 'auto',
      borderTop: '1px solid var(--color-border)',
      fontFamily: 'var(--font-body)'
    }}>
      <div className="container" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '30px',
        marginBottom: '30px'
      }}>
        <div>
          <h3 style={{
            color: 'var(--color-accent)',
            fontFamily: 'var(--font-headings)',
            fontSize: '1.3rem',
            marginBottom: '15px'
          }}>
            VELVET & THREAD
          </h3>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            Prva online destinacija za premium odeću i moderne modne dodatke. Pronađite svoj stil sa nama.
          </p>
        </div>

        <div>
          <h4 style={{ color: '#fff', marginBottom: '15px', fontFamily: 'var(--font-headings)' }}>Kategorije</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Muška odeća</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Ženska odeća</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Aksesoari i nakit</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Nova kolekcija</li>
          </ul>
        </div>

        <div>
          <h4 style={{ color: '#fff', marginBottom: '15px', fontFamily: 'var(--font-headings)' }}>Korisnička podrška</h4>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Česta pitanja (FAQ)</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Uslovi korišćenja</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Politika privatnosti</li>
            <li style={{ marginBottom: '8px', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Kontakt i podrška</li>
          </ul>
        </div>
      </div>

      <div className="container" style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        paddingTop: '20px',
        textAlign: 'center',
        fontSize: '0.85rem',
        color: 'var(--color-text-muted)'
      }}>
        <p>&copy; 2026 VELVET & THREAD. Sva prava zadržana. Projekat iz Web orijentisanih tehnologija.</p>
      </div>
    </footer>
  );
};

export default Footer;
