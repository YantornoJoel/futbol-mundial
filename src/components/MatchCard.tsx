import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import type { Match, MatchStatus } from '../types';
import { groupColor } from '../utils/colors';
import { formatLong, teamCode, teamEs } from '../utils/format';

interface Props {
  match: Match;
  onOpenDetail?: (match: Match) => void;
}

function TeamBadge({ name, flag }: { name: string; flag: string | null }) {
  if (flag) {
    return (
      <div className="team-circle has-flag">
        <img src={flag} alt={name} />
      </div>
    );
  }
  return <div className="team-circle">{teamCode(name, null)}</div>;
}

function statusLabel(status?: MatchStatus): string {
  switch (status) {
    case 'TIMED':
    case 'SCHEDULED':
      return 'Programado';
    case 'IN_PLAY':
    case 'LIVE':
      return 'En vivo';
    case 'PAUSED':
      return 'Pausado';
    case 'FINISHED':
      return 'Finalizado';
    case 'POSTPONED':
      return 'Postergado';
    case 'SUSPENDED':
      return 'Suspendido';
    case 'CANCELLED':
      return 'Cancelado';
    case 'AWARDED':
      return 'Asignado';
    default:
      return '';
  }
}

function isLiveStatus(status?: MatchStatus): boolean {
  return status === 'IN_PLAY' || status === 'LIVE' || status === 'PAUSED';
}

function hasScore(match: Match): boolean {
  return match.score?.home !== null && match.score?.home !== undefined && match.score?.away !== null && match.score?.away !== undefined;
}

export default function MatchCard({ match, onOpenDetail }: Props) {
  const color = groupColor(match.group);
  const label = statusLabel(match.status);
  const isInteractive = Boolean(onOpenDetail);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== 'mouse') return;

    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - y) * 8;
    const rotateY = (x - 0.5) * 10;

    card.style.setProperty('--card-rotate-x', `${rotateX.toFixed(2)}deg`);
    card.style.setProperty('--card-rotate-y', `${rotateY.toFixed(2)}deg`);
    card.style.setProperty('--card-shine-x', `${(x * 100).toFixed(0)}%`);
    card.style.setProperty('--card-shine-y', `${(y * 100).toFixed(0)}%`);
  };

  const resetCardTilt = (event: PointerEvent<HTMLElement>) => {
    const card = event.currentTarget;

    card.style.setProperty('--card-rotate-x', '0deg');
    card.style.setProperty('--card-rotate-y', '0deg');
    card.style.setProperty('--card-shine-x', '50%');
    card.style.setProperty('--card-shine-y', '0%');
  };

  const openDetail = () => {
    onOpenDetail?.(match);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!isInteractive) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    openDetail();
  };

  return (
    <article
      className={`match-card${isInteractive ? ' match-card-interactive' : ''}`}
      style={{ '--group-color': color } as CSSProperties}
      role={isInteractive ? 'button' : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={isInteractive ? `Ver detalle de ${teamEs(match.homeTeam)} contra ${teamEs(match.awayTeam)}` : undefined}
      onClick={isInteractive ? openDetail : undefined}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetCardTilt}
    >
      <div className="match-top" />
      <div className="match-header">
        <span className="group-badge" style={{ background: color }}>{match.group}</span>
        <span className="match-date">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          {formatLong(match.date)}
        </span>
      </div>

      <div className="teams">
        <div className="team">
          <TeamBadge name={match.homeTeam} flag={match.homeFlag} />
          <div className="team-name">{teamEs(match.homeTeam)}</div>
        </div>
        <div className={hasScore(match) ? 'score' : 'vs'}>
          {hasScore(match) ? `${match.score?.home} - ${match.score?.away}` : 'VS'}
        </div>
        <div className="team">
          <TeamBadge name={match.awayTeam} flag={match.awayFlag} />
          <div className="team-name">{teamEs(match.awayTeam)}</div>
        </div>
      </div>

      <div className="info-row">
        <div className="info-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div className="info-text">
          <span className="info-label">HORA ARGENTINA</span>
          <span className="info-value">{match.timeArgentina} hs</span>
        </div>
      </div>

      <div className="info-row">
        <div className="info-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
          </svg>
        </div>
        <div className="info-text">
          <span className="info-label">ESTADIO</span>
          <span className="info-value">{match.stadium}</span>
        </div>
      </div>

      {label && (
        <div className="match-card-footer">
          <span className={`status-badge ${isLiveStatus(match.status) ? 'live' : ''}`}>{label}</span>
        </div>
      )}
    </article>
  );
}
