import type { Match, WorldCupMetadata } from '../types';
import { teamEs } from '../utils/format';

interface Props {
  metadata: WorldCupMetadata;
  nextMatch: Match | null;
  nextMatchCount: number;
  source: 'local' | 'api';
}

const formatDate = (date?: string) => {
  if (!date) return 'Por confirmar';

  return new Date(`${date}T12:00:00-03:00`).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

function WhistleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 7h6l-2 4" />
      <path d="M5 11a6 6 0 1 0 12 0 6 6 0 0 0-12 0Z" />
      <path d="M9 11h.01" />
      <path d="M3 21l4.2-4.2" />
    </svg>
  );
}

function BallIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="m8 8 4-2 4 2 1 5-5 4-5-4 1-5Z" />
      <path d="m12 6v4" />
      <path d="m8 8-3 2" />
      <path d="m16 8 3 2" />
      <path d="m7 13-1 4" />
      <path d="m17 13 1 4" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2 3 14h8l-1 8 11-14h-8l1-6Z" />
    </svg>
  );
}

export default function WorldCupStats({ metadata, nextMatch, nextMatchCount, source }: Props) {
  const nextValue = nextMatch
    ? `${formatDate(nextMatch.date)} · ${nextMatch.timeArgentina}`
    : 'Por confirmar';
  const nextLabel = nextMatch
    ? `${teamEs(nextMatch.homeTeam)} vs ${teamEs(nextMatch.awayTeam)}`
    : 'La próxima fecha aparecerá cuando la API publique el fixture.';
  const nextHint = nextMatch && nextMatchCount > 1
    ? `${nextMatchCount} partidos ese día`
    : source === 'api'
      ? 'Fuente: football-data.org'
      : 'Fuente: datos locales de respaldo';

  return (
    <section className="worldcup-stats" aria-labelledby="worldcup-stats-title">
      <div className="section-pill stats-pill">
        <SparkIcon />
        Datos del Mundial
      </div>
      <div className="section-heading">
        <h2 id="worldcup-stats-title">Datos del Mundial</h2>
        <p>Un tablero rápido con calendario, volumen de partidos y avance del torneo.</p>
      </div>

      <div className="stats-grid">
        <article className="stat-card stat-card-featured">
          <div className="stat-icon"><CalendarIcon /></div>
          <span className="stat-label">Inicio / final</span>
          <strong>{formatDate(metadata.startDate)}</strong>
          <small>{formatDate(metadata.endDate)}</small>
        </article>

        <article className="stat-card">
          <div className="stat-icon"><WhistleIcon /></div>
          <span className="stat-label">Partidos</span>
          <strong>{metadata.totalMatches}</strong>
          <small>programados para esta edición</small>
        </article>

        <article className="stat-card">
          <div className="stat-icon"><BallIcon /></div>
          <span className="stat-label">Jugados</span>
          <strong>{metadata.playedMatches}</strong>
          <small>{metadata.totalMatches - metadata.playedMatches} pendientes</small>
        </article>

        <article className="stat-card stat-card-wide">
          <div className="stat-icon"><SparkIcon /></div>
          <span className="stat-label">Próxima fecha</span>
          <strong>{nextValue}</strong>
          <small>{nextLabel}</small>
          <em>{nextHint}</em>
        </article>
      </div>
    </section>
  );
}
