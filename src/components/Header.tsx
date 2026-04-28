export default function Header() {
  return (
    <header className="hero">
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
    </header>
  );
}
