import { useEffect, useRef, useState } from 'react';
import { fetchWorldCupMatchDetail, type ApiMatch, type ApiTeam } from '../services/footballData';
import type { Match, MatchScore, MatchStatus } from '../types';
import { formatLong, teamEs } from '../utils/format';

interface Props {
  match: Match | null;
  open: boolean;
  onClose: () => void;
}

type DetailState = {
  matchId: number;
  detail: ApiMatch | null;
  error: string | null;
} | null;

const ARGENTINA_TIME_ZONE = 'America/Argentina/Buenos_Aires';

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
      return 'Sin estado informado';
  }
}

function stageLabel(stage?: string): string {
  if (!stage) return 'No informada';

  switch (stage) {
    case 'GROUP_STAGE':
      return 'Fase de grupos';
    case 'LAST_32':
      return '16avos de final';
    case 'LAST_16':
      return 'Octavos de final';
    case 'QUARTER_FINALS':
      return 'Cuartos de final';
    case 'SEMI_FINALS':
      return 'Semifinal';
    case 'THIRD_PLACE':
      return 'Tercer puesto';
    case 'FINAL':
      return 'Final';
    default:
      return stage.replaceAll('_', ' ');
  }
}

function scoreLabel(score?: MatchScore): string | null {
  if (score?.home == null || score.away == null) return null;
  return `${score.home} - ${score.away}`;
}

function apiTeamName(team: ApiTeam | null | undefined, fallback: string): string {
  return team?.name || team?.shortName || team?.tla || fallback;
}

function formatApiDate(utcDate?: string): string | null {
  if (!utcDate) return null;

  return new Intl.DateTimeFormat('es-AR', {
    timeZone: ARGENTINA_TIME_ZONE,
    dateStyle: 'full',
  }).format(new Date(utcDate));
}

function formatApiTime(utcDate?: string): string | null {
  if (!utcDate) return null;

  return new Intl.DateTimeFormat('es-AR', {
    timeZone: ARGENTINA_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(utcDate));
}

function winnerLabel(detail: ApiMatch | null, match: Match): string | null {
  const winner = detail?.score?.winner;
  if (!winner) return null;

  if (winner === 'DRAW') return 'Empate';
  if (winner === 'HOME_TEAM') return teamEs(apiTeamName(detail.homeTeam, match.homeTeam));
  if (winner === 'AWAY_TEAM') return teamEs(apiTeamName(detail.awayTeam, match.awayTeam));

  return winner.replaceAll('_', ' ');
}

export default function MatchDetailModal({ match, open, onClose }: Props) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [detailState, setDetailState] = useState<DetailState>(null);
  const apiId = match?.apiId;
  const hasResolvedCurrentDetail = Boolean(apiId && detailState?.matchId === apiId);
  const loading = Boolean(open && apiId && !hasResolvedCurrentDetail);
  const detail = hasResolvedCurrentDetail ? detailState?.detail ?? null : null;
  const apiError = hasResolvedCurrentDetail ? detailState?.error : null;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  useEffect(() => {
    if (open) closeButtonRef.current?.focus();
  }, [match?.id, open]);

  useEffect(() => {
    if (!open || !apiId) return;

    let active = true;

    fetchWorldCupMatchDetail(apiId)
      .then(apiDetail => {
        if (!active) return;

        setDetailState({
          matchId: apiId,
          detail: apiDetail,
          error: apiDetail ? null : 'football-data.org no devolvio detalle para este partido.',
        });
      })
      .catch(error => {
        if (!active) return;

        setDetailState({
          matchId: apiId,
          detail: null,
          error: error instanceof Error ? error.message : 'No se pudo obtener el detalle del partido.',
        });
      });

    return () => {
      active = false;
    };
  }, [apiId, open]);

  if (!open || !match) return null;

  const homeTeam = teamEs(apiTeamName(detail?.homeTeam, match.homeTeam));
  const awayTeam = teamEs(apiTeamName(detail?.awayTeam, match.awayTeam));
  const fullTimeScore = scoreLabel(detail?.score?.fullTime) ?? scoreLabel(match.score);
  const halfTimeScore = scoreLabel(detail?.score?.halfTime);
  const winner = winnerLabel(detail, match);
  const sourceLabel = detail ? 'Detalle de football-data.org' : 'Fallback local';
  const sourceReason = !apiId
    ? 'Este partido no tiene apiId asociado.'
    : apiError ?? 'Se muestran datos locales hasta que llegue el detalle.';

  return (
    <div className="modal-backdrop match-detail-backdrop" onMouseDown={event => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className="match-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-detail-title"
        aria-describedby="match-detail-description"
      >
        <div className="match-detail-header">
          <div>
            <span className="match-detail-kicker">{match.group}</span>
            <h3 id="match-detail-title">{homeTeam} vs {awayTeam}</h3>
          </div>
          <button ref={closeButtonRef} type="button" className="match-detail-close" onClick={onClose} aria-label="Cerrar detalle del partido">
            ×
          </button>
        </div>

        <div id="match-detail-description" className="match-detail-source">
          <strong>{loading ? 'Consultando detalle...' : sourceLabel}</strong>
          {!loading && !detail && <span>{sourceReason}</span>}
          {detail && <span>Datos provistos por football-data.org</span>}
        </div>

        <div className="match-detail-scoreboard">
          <div>
            <span>{homeTeam}</span>
            <strong>{fullTimeScore?.split(' - ')[0] ?? '-'}</strong>
          </div>
          <small>{statusLabel(detail?.status ?? match.status)}</small>
          <div>
            <span>{awayTeam}</span>
            <strong>{fullTimeScore?.split(' - ')[1] ?? '-'}</strong>
          </div>
        </div>

        <dl className="match-detail-grid">
          <div>
            <dt>Fecha</dt>
            <dd>{formatApiDate(detail?.utcDate) ?? formatLong(match.date)}</dd>
          </div>
          <div>
            <dt>Hora Argentina</dt>
            <dd>{formatApiTime(detail?.utcDate) ?? `${match.timeArgentina} hs`}</dd>
          </div>
          <div>
            <dt>Grupo</dt>
            <dd>{match.group}</dd>
          </div>
          <div>
            <dt>Fase</dt>
            <dd>{stageLabel(detail?.stage ?? match.stage)}</dd>
          </div>
          {match.stadium && (
            <div>
              <dt>Estadio</dt>
              <dd>{match.stadium}</dd>
            </div>
          )}
          <div>
            <dt>Estado</dt>
            <dd>{statusLabel(detail?.status ?? match.status)}</dd>
          </div>
          <div>
            <dt>Resultado final</dt>
            <dd>{fullTimeScore ?? 'No informado'}</dd>
          </div>
          <div>
            <dt>Entretiempo</dt>
            <dd>{halfTimeScore ?? 'No informado'}</dd>
          </div>
          <div>
            <dt>Ganador</dt>
            <dd>{winner ?? 'No informado'}</dd>
          </div>
          {detail?.lastUpdated && (
            <div>
              <dt>Actualizado</dt>
              <dd>{new Date(detail.lastUpdated).toLocaleString('es-AR', { hour12: false })}</dd>
            </div>
          )}
        </dl>

        <p className="match-detail-note">
          No se inventan eventos, formaciones ni estadisticas: si football-data.org no los entrega para este partido, no se muestran.
        </p>
      </section>
    </div>
  );
}
