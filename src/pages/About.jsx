import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  const team = [
    { name: 'Member One', role: 'Product Lead', img: '' },
    { name: 'Member Two', role: 'Engineering', img: '' },
    { name: 'Member Three', role: 'Design', img: '' }
  ];

  return (
    <div style={{ padding: '32px', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div style={{ color: 'white', fontSize: 28, fontWeight: 700 }}>About Us</div>
        <Link to="/" className="glass-light" style={{ padding: '8px 12px', borderRadius: 12, color: 'white', textDecoration: 'none' }}>Home</Link>
      </div>
      <div className="glass" style={{ padding: 24, borderRadius: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          {team.map((t, i) => (
            <div key={i} className="glass-light" style={{ padding: 20, borderRadius: 12, display: 'grid', gridTemplateRows: 'auto auto 1fr auto', gap: 12, minHeight: 240 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 84, height: 84, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                  {t.img ? (
                    <img src={t.img} alt={t.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: 12 }}>Add Photo</div>
                  )}
                </div>
                <div>
                  <div style={{ color: 'white', fontSize: 18, fontWeight: 700 }}>{t.name}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{t.role}</div>
                </div>
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.5 }}>
                Passionate about energy, design and data. This is a placeholder bio. Add a short summary or responsibilities here to make the card fuller.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['Energy', 'React', 'Design', 'Analytics'].map((tag, idx) => (
                  <div key={idx} style={{ color: 'rgba(255,255,255,0.85)', fontSize: 11, background: 'rgba(255,255,255,0.08)', padding: '6px 10px', borderRadius: 999 }}>{tag}</div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>🔗</a>
                  <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>🐦</a>
                  <a href="#" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>✉️</a>
                </div>
                <div style={{ color: 'white', fontSize: 12, opacity: 0.8 }}>Available</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}