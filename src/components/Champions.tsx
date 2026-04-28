import champions from '../data/champions';

const PODIUM_COLORS = ['#f59e0b', '#cbd5e1', '#fb923c'];

const FLAG_BY_CODE: Record<string, string> = {
  BR: 'https://flagcdn.com/br.svg',
  DE: 'https://flagcdn.com/de.svg',
  AR: 'https://flagcdn.com/ar.svg',
  UY: 'https://flagcdn.com/uy.svg',
  FR: 'https://flagcdn.com/fr.svg',
  ES: 'https://flagcdn.com/es.svg',
};

export default function Champions() {
  return (
    <section className="champions">
      <div className="champions-pill">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 21h8" />
          <path d="M12 17v4" />
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
        </svg>
        Ganadores
      </div>
      <h2 className="champions-title">Campeones del Mundo</h2>
      <p className="champions-subtitle">Las selecciones que han levantado la Copa del Mundo FIFA</p>

      <div className="champions-table">
        <div className="champions-head">
          <span>#</span>
          <span>Selección</span>
          <span>Títulos</span>
          <span>Años</span>
        </div>
        {champions.map((c, i) => (
          <div className="champions-row" key={c.code}>
            <span
              className="rank"
              style={{ background: PODIUM_COLORS[i] ?? '#1f2937', color: i < 3 ? '#0b1220' : '#9ca3af' }}
            >
              {i + 1}
            </span>
            <span className="champ-team">
              {FLAG_BY_CODE[c.code] && (
                <img src={FLAG_BY_CODE[c.code]} alt="" className="champ-flag" />
              )}
              <span className="chip-code">{c.code}</span>
              <strong className="champ-name">{c.name}</strong>
            </span>
            <span className="champ-titles">
              {Array.from({ length: c.titles }).map((_, j) => (
                <span key={j} className="star">★</span>
              ))}
              <strong>{c.titles}</strong>
            </span>
            <span className="champ-years">
              {c.years.map(y => (
                <span key={y} className="year-pill">{y}</span>
              ))}
            </span>
          </div>
        ))}
        <div className="champions-foot">
          Solo se muestran las selecciones que ganaron al menos un Mundial
        </div>
      </div>
    </section>
  );
}
