import type { WorldCupScorer } from '../types';
import { teamEs } from '../utils/format';

interface Props {
  scorers: WorldCupScorer[];
  source: 'local' | 'api';
  loading: boolean;
  error?: string;
  fetchedAt?: number;
}

const formatFetchedAt = (value?: number) =>
  value
    ? new Date(value).toLocaleString('es-AR', {
      hour12: false,
    })
    : null;

function BootIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 14V7l4 2 3 4h5l4 3v2H8a4 4 0 0 1-4-4Z" />
      <path d="M7 18v2" />
      <path d="M12 18v2" />
      <path d="M17 18v2" />
    </svg>
  );
}

function TrophyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 21h8" />
      <path d="M12 17v4" />
      <path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" />
      <path d="M5 4H3v2a4 4 0 0 0 4 4" />
      <path d="M19 4h2v2a4 4 0 0 1-4 4" />
    </svg>
  );
}

export default function TopScorers({ scorers, source, loading, error, fetchedAt }: Props) {
  const updatedAt = formatFetchedAt(fetchedAt);

  return (
    <section className="scorers-section" aria-labelledby="scorers-title">
      <div className="section-pill scorers-pill">
        <BootIcon />
        Goleadores
      </div>
      <div className="section-heading">
        <h2 id="scorers-title">Goleadores</h2>
        <p>Ranking oficial del Mundial 2026 conectado a football-data.org, sin inventar nombres.</p>
      </div>

      {scorers.length > 0 ? (
        <div className="scorers-table">
          <div className="scorers-head">
            <span>#</span>
            <span>Jugador</span>
            <span>Selección</span>
            <span>Goles</span>
            <span>Asist.</span>
          </div>
          {scorers.slice(0, 12).map((scorer, index) => (
            <div className="scorers-row" key={`${scorer.playerId ?? scorer.playerName}-${scorer.teamName}`}>
              <span className="scorer-rank">{index + 1}</span>
              <strong className="scorer-player">{scorer.playerName}</strong>
              <span className="scorer-team">
                {scorer.teamCrest && <img src={scorer.teamCrest} alt="" className="scorer-crest" />}
                <span>{teamEs(scorer.teamName)}</span>
              </span>
              <span className="scorer-goals">{scorer.goals}</span>
              <span className="scorer-assists">{scorer.assists ?? '—'}</span>
            </div>
          ))}
          <div className="scorers-foot">
            Datos provistos por football-data.org{updatedAt ? ` · actualizado: ${updatedAt}` : ''}.
          </div>
        </div>
      ) : (
        <div className="scorers-empty">
          <div className="scorers-empty-orb"><TrophyIcon /></div>
          <div>
            <h3>Todavía no hay goleadores registrados</h3>
            <p>
              {error
                ? `No pudimos consultar el endpoint de goleadores (${error}). Mostramos este estado seguro para no romper la app.`
                : 'football-data.org todavía devuelve 0 goleadores para la temporada 2026. Van a aparecer acá cuando haya partidos jugados.'}
            </p>
            <span>
              {loading
                ? 'Consultando football-data.org...'
                : source === 'api'
                  ? 'Fuente: football-data.org · endpoint /competitions/WC/scorers?season=2026'
                  : 'Fallback visual activo: sin datos locales de goleadores.'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
