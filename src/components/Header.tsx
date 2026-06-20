import { useRef, type PointerEvent } from 'react';

export default function Header() {
  const heroRef = useRef<HTMLElement | null>(null);

  const handleHeroPointerMove = (event: PointerEvent<HTMLElement>) => {
    const hero = heroRef.current;
    if (!hero) return;

    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * 8;
    const rotateY = (x - 0.5) * 10;

    hero.style.setProperty('--hero-rotate-x', `${rotateX.toFixed(2)}deg`);
    hero.style.setProperty('--hero-rotate-y', `${rotateY.toFixed(2)}deg`);
    hero.style.setProperty('--hero-ring-tilt-one', `${(-rotateY).toFixed(2)}deg`);
    hero.style.setProperty('--hero-ring-tilt-two', `${(rotateY * 1.4).toFixed(2)}deg`);
    hero.style.setProperty('--hero-ball-rotate-x', `${(-rotateX * 1.6).toFixed(2)}deg`);
    hero.style.setProperty('--hero-ball-rotate-y', `${(rotateY * 2.2).toFixed(2)}deg`);
    hero.style.setProperty('--hero-shine-x', `${(x * 100).toFixed(0)}%`);
    hero.style.setProperty('--hero-shine-y', `${(y * 100).toFixed(0)}%`);
  };

  const resetHeroTilt = () => {
    const hero = heroRef.current;
    if (!hero) return;

    hero.style.setProperty('--hero-rotate-x', '0deg');
    hero.style.setProperty('--hero-rotate-y', '0deg');
    hero.style.setProperty('--hero-ring-tilt-one', '0deg');
    hero.style.setProperty('--hero-ring-tilt-two', '0deg');
    hero.style.setProperty('--hero-ball-rotate-x', '0deg');
    hero.style.setProperty('--hero-ball-rotate-y', '0deg');
    hero.style.setProperty('--hero-shine-x', '50%');
    hero.style.setProperty('--hero-shine-y', '22%');
  };

  return (
    <header
      className="hero"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={resetHeroTilt}
    >
      <div className="hero-3d-scene" aria-hidden="true">
        <div className="stadium-ring stadium-ring-one" />
        <div className="stadium-ring stadium-ring-two" />
        <div className="hero-ball-3d">
          <span className="trionda-wave trionda-wave-red">
            <span className="trionda-icon">✦</span>
          </span>
          <span className="trionda-wave trionda-wave-green">
            <span className="trionda-icon">⌁</span>
          </span>
          <span className="trionda-wave trionda-wave-blue">
            <span className="trionda-icon">★</span>
          </span>
          <span className="trionda-center" />
          <span className="ball-seam ball-seam-one" />
          <span className="ball-seam ball-seam-two" />
          <span className="ball-highlight" />
        </div>
      </div>

      <div className="hero-content">
        <div className="hero-trophy">
          <svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8 21h8" />
            <path d="M12 17v4" />
            <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
            <path d="M17 5h2a2 2 0 0 1 2 2v0a4 4 0 0 1-4 4" />
            <path d="M7 5H5a2 2 0 0 0-2 2v0a4 4 0 0 0 4 4" />
          </svg>
        </div>
        <div className="hero-eyebrow">
          <span className="sparkle">✦</span>
          FIFA WORLD CUP
          <span className="sparkle">✦</span>
        </div>
        <h1 className="hero-title">
          <span className="title-white">Mundial </span>
          <span className="title-mint">2026</span>
        </h1>
        <p className="hero-subtitle">Calendario completo de partidos del campeonato mundial de fútbol</p>
        <div className="hero-hosts">
          <span className="host host-mx">
            <img src="https://flagcdn.com/mx.svg" alt="" className="host-flag" />
            <b>MX</b> México
          </span>
          <span className="host host-us">
            <img src="https://flagcdn.com/us.svg" alt="" className="host-flag" />
            <b>US</b> Estados Unidos
          </span>
          <span className="host host-ca">
            <img src="https://flagcdn.com/ca.svg" alt="" className="host-flag" />
            <b>CA</b> Canadá
          </span>
        </div>
      </div>
    </header>
  );
}
