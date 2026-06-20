import localMatches from '../data/matches';
import localGroups from '../data/groups';
import type { GroupTeam, Match, MatchScore, MatchStatus, WorldCupMetadata, WorldCupScorer } from '../types';

export const FOOTBALL_DATA_BASE_URL = 'https://api.football-data.org/v4';
export const FOOTBALL_DATA_DEV_PROXY_PATH = '/football-data-api';
export const FOOTBALL_DATA_SERVERLESS_PROXY_PATH = '/api/football-data';
export const WORLD_CUP_COMPETITION_CODE = 'WC';
export const WORLD_CUP_SEASON = 2026;

const CACHE_KEY = 'football-data:world-cup-2026:v1';
const SCORERS_CACHE_KEY = 'football-data:world-cup-2026:scorers:v1';
const DEFAULT_CACHE_MS = 6 * 60 * 60 * 1000;
const LIVE_CACHE_MS = 60 * 1000;
const SCORERS_CACHE_MS = 12 * 60 * 60 * 1000;
const ARGENTINA_TIME_ZONE = 'America/Argentina/Buenos_Aires';
const LIVE_STATUSES = new Set<MatchStatus>(['IN_PLAY', 'PAUSED', 'LIVE']);
const FINAL_STATUSES = new Set<MatchStatus>(['FINISHED', 'AWARDED']);

export type ApiTeam = {
  id?: number;
  name?: string;
  shortName?: string;
  tla?: string;
  crest?: string;
};

export type ApiMatch = {
  id: number;
  utcDate: string;
  status: MatchStatus;
  matchday?: number;
  stage?: string;
  group?: string | null;
  lastUpdated?: string;
  homeTeam?: ApiTeam | null;
  awayTeam?: ApiTeam | null;
  score?: {
    winner?: string | null;
    fullTime?: MatchScore;
    halfTime?: MatchScore;
  };
};

export type ApiCompetition = {
  id?: number;
  name?: string;
  code?: string;
  currentSeason?: {
    id?: number;
    startDate?: string;
    endDate?: string;
    currentMatchday?: number;
  };
};

export type ApiScorer = {
  player?: {
    id?: number;
    name?: string;
  };
  team?: ApiTeam | null;
  goals?: number;
  assists?: number | null;
};

type CachedWorldCupData = {
  fetchedAt: number;
  expiresAt: number;
  matches: ApiMatch[];
  teams: ApiTeam[];
  competition?: ApiCompetition;
};

type CachedWorldCupScorers = {
  fetchedAt: number;
  expiresAt: number;
  scorers: ApiScorer[];
};

export type WorldCupDataSource = 'local' | 'api';

export type WorldCupData = {
  source: WorldCupDataSource;
  matches: Match[];
  groups: Record<string, GroupTeam[]>;
  metadata: WorldCupMetadata;
  fetchedAt?: number;
  error?: string;
};

export type WorldCupScorersData = {
  source: WorldCupDataSource;
  scorers: WorldCupScorer[];
  fetchedAt?: number;
  error?: string;
};

export type StandingRow = {
  team: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

let worldCupDataRequest: Promise<WorldCupData> | null = null;
let worldCupScorersRequest: Promise<WorldCupScorersData> | null = null;
const matchDetailRequests = new Map<number, Promise<ApiMatch>>();

export function getFootballDataToken(): string | null {
  const env = import.meta.env;
  return (
    env.VITE_FOOTBALL_DATA_TOKEN ||
    env.VITE_FOOTBALL_DATA_KEY ||
    env.VITE_FOOTBALLDATA_TOKEN ||
    null
  );
}

export function hasFootballDataToken(): boolean {
  return Boolean(getFootballDataToken());
}

export function canUseFootballDataApi(): boolean {
  return import.meta.env.PROD || hasFootballDataToken();
}

export function hasLiveMatch(matches: Match[]): boolean {
  return matches.some(match => match.status && LIVE_STATUSES.has(match.status));
}

export function getLocalWorldCupData(error?: string): WorldCupData {
  const matches = localMatches.map(match => ({ ...match, source: 'local' as const }));

  return {
    source: 'local',
    matches,
    groups: localGroups,
    metadata: buildWorldCupMetadata(matches),
    error,
  };
}

export function getLocalWorldCupScorers(error?: string): WorldCupScorersData {
  return {
    source: 'local',
    scorers: [],
    error,
  };
}

export async function getWorldCupData({ forceRefresh = false } = {}): Promise<WorldCupData> {
  const token = getFootballDataToken();

  if (!canUseFootballDataApi()) {
    return getLocalWorldCupData('No hay token de football-data.org configurado.');
  }

  if (!forceRefresh) {
    const cached = readCache();
    if (cached) return fromCachedApiData(cached);
  }

  if (worldCupDataRequest) return worldCupDataRequest;

  worldCupDataRequest = fetchWorldCupData(token)
    .catch(error => getLocalWorldCupData(error instanceof Error ? error.message : 'No se pudo obtener football-data.org.'))
    .finally(() => {
      worldCupDataRequest = null;
    });

  return worldCupDataRequest;
}

export async function getWorldCupScorers({ forceRefresh = false } = {}): Promise<WorldCupScorersData> {
  const token = getFootballDataToken();

  if (!canUseFootballDataApi()) {
    return getLocalWorldCupScorers('No hay token de football-data.org configurado.');
  }

  if (!forceRefresh) {
    const cached = readScorersCache();
    if (cached) return fromCachedScorersData(cached);
  }

  if (worldCupScorersRequest) return worldCupScorersRequest;

  worldCupScorersRequest = fetchWorldCupScorers(token)
    .catch(error =>
      getLocalWorldCupScorers(
        error instanceof Error ? error.message : 'No se pudo obtener la tabla de goleadores.',
      ),
    )
    .finally(() => {
      worldCupScorersRequest = null;
    });

  return worldCupScorersRequest;
}

export async function fetchWorldCupMatchDetail(matchId: number): Promise<ApiMatch | null> {
  const token = getFootballDataToken();
  if (!canUseFootballDataApi()) return null;

  const existing = matchDetailRequests.get(matchId);
  if (existing) return existing;

  const request = fetchJson<ApiMatch>(`/matches/${matchId}`, token)
    .finally(() => {
      matchDetailRequests.delete(matchId);
    });

  matchDetailRequests.set(matchId, request);
  return request;
}

async function fetchWorldCupData(token: string | null): Promise<WorldCupData> {
  const matchesResponse = await fetchJson<{ matches?: ApiMatch[] }>(
    `/competitions/${WORLD_CUP_COMPETITION_CODE}/matches?season=${WORLD_CUP_SEASON}`,
    token,
  );

  const apiMatches = matchesResponse.matches ?? [];
  if (apiMatches.length === 0) {
    throw new Error('football-data.org no devolvio partidos para Mundial 2026.');
  }

  const [competition, apiTeams] = await Promise.all([
    fetchJson<ApiCompetition>(`/competitions/${WORLD_CUP_COMPETITION_CODE}`, token).catch(() => undefined),
    fetchJson<{ teams?: ApiTeam[] }>(
      `/competitions/${WORLD_CUP_COMPETITION_CODE}/teams?season=${WORLD_CUP_SEASON}`,
      token,
    )
      .then(response => response.teams ?? [])
      .catch(() => []),
  ]);

  const now = Date.now();
  const cached: CachedWorldCupData = {
    fetchedAt: now,
    expiresAt: getCacheExpiresAt(now, apiMatches),
    matches: apiMatches,
    teams: apiTeams,
    competition,
  };
  writeCache(cached);

  return fromCachedApiData(cached);
}

async function fetchWorldCupScorers(token: string | null): Promise<WorldCupScorersData> {
  const scorersResponse = await fetchJson<{ scorers?: ApiScorer[] }>(
    `/competitions/${WORLD_CUP_COMPETITION_CODE}/scorers?season=${WORLD_CUP_SEASON}`,
    token,
  );

  const now = Date.now();
  const cached: CachedWorldCupScorers = {
    fetchedAt: now,
    expiresAt: now + SCORERS_CACHE_MS,
    scorers: scorersResponse.scorers ?? [],
  };
  writeScorersCache(cached);

  return fromCachedScorersData(cached);
}

async function fetchJson<T>(path: string, token: string | null): Promise<T> {
  const headers: HeadersInit = {};

  if (import.meta.env.DEV) {
    if (!token) throw new Error('No hay token de football-data.org configurado.');
    headers['X-Auth-Token'] = token;
  }

  const response = await fetch(getFootballDataRequestUrl(path), { headers });

  if (!response.ok) {
    throw new Error(`football-data.org respondio HTTP ${response.status} para ${path}.`);
  }

  return response.json() as Promise<T>;
}

function getFootballDataRequestUrl(path: string): string {
  if (import.meta.env.DEV) return `${FOOTBALL_DATA_DEV_PROXY_PATH}${path}`;

  return `${FOOTBALL_DATA_SERVERLESS_PROXY_PATH}?path=${encodeURIComponent(path)}`;
}

function fromCachedApiData(cached: CachedWorldCupData): WorldCupData {
  const teamsByName = new Map(cached.teams.map(team => [normalizeName(team.name), team]));
  const matches = cached.matches.map((apiMatch, index) => mapApiMatch(apiMatch, localMatches[index], teamsByName));

  return {
    source: 'api',
    matches,
    groups: buildGroupsFromMatches(matches),
    metadata: buildWorldCupMetadata(matches, cached.competition),
    fetchedAt: cached.fetchedAt,
  };
}

function fromCachedScorersData(cached: CachedWorldCupScorers): WorldCupScorersData {
  return {
    source: 'api',
    scorers: cached.scorers.map(mapApiScorer).filter(scorer => scorer.playerName !== 'Jugador por confirmar'),
    fetchedAt: cached.fetchedAt,
  };
}

function mapApiMatch(apiMatch: ApiMatch, localMatch: Match | undefined, teamsByName: Map<string, ApiTeam>): Match {
  const date = formatArgentinaDate(apiMatch.utcDate);
  const timeArgentina = formatArgentinaTime(apiMatch.utcDate);
  const homeTeam = getTeamName(apiMatch.homeTeam, localMatch?.homeTeam ?? 'Por definir');
  const awayTeam = getTeamName(apiMatch.awayTeam, localMatch?.awayTeam ?? 'Por definir');
  const enrichedHome = teamsByName.get(normalizeName(homeTeam)) ?? apiMatch.homeTeam ?? undefined;
  const enrichedAway = teamsByName.get(normalizeName(awayTeam)) ?? apiMatch.awayTeam ?? undefined;

  return {
    id: apiMatch.id,
    apiId: apiMatch.id,
    date,
    timeArgentina,
    homeTeam,
    homeFlag: enrichedHome?.crest ?? localMatch?.homeFlag ?? null,
    awayTeam,
    awayFlag: enrichedAway?.crest ?? localMatch?.awayFlag ?? null,
    stadium: localMatch?.stadium ?? 'Sede por confirmar',
    group: mapCompetitionPhase(apiMatch.group, apiMatch.stage, localMatch?.group),
    status: apiMatch.status,
    score: apiMatch.score?.fullTime ?? undefined,
    matchday: apiMatch.matchday,
    stage: apiMatch.stage,
    lastUpdated: apiMatch.lastUpdated,
    source: 'api',
  };
}

function getTeamName(team: ApiTeam | null | undefined, fallback: string): string {
  return team?.name || team?.shortName || team?.tla || fallback;
}

function mapCompetitionPhase(apiGroup?: string | null, stage?: string, fallback?: string): string {
  if (apiGroup?.startsWith('GROUP_')) {
    return `Grupo ${apiGroup.replace('GROUP_', '')}`;
  }

  switch (stage) {
    case 'GROUP_STAGE':
      return fallback ?? 'Fase de grupos';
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
      return fallback ?? stage?.replaceAll('_', ' ') ?? 'Mundial 2026';
  }
}

function buildGroupsFromMatches(matches: Match[]): Record<string, GroupTeam[]> {
  const groups: Record<string, GroupTeam[]> = {};

  for (const match of matches) {
    if (!match.group.startsWith('Grupo ')) continue;

    groups[match.group] ??= [];
    addGroupTeam(groups[match.group], match.homeTeam, match.homeFlag);
    addGroupTeam(groups[match.group], match.awayTeam, match.awayFlag);
  }

  return Object.keys(groups).length > 0 ? groups : localGroups;
}

function buildWorldCupMetadata(matches: Match[], competition?: ApiCompetition): WorldCupMetadata {
  const sortedDates = matches.map(match => match.date).sort();
  const season = competition?.currentSeason;

  return {
    startDate: season?.startDate ?? sortedDates[0],
    endDate: season?.endDate ?? sortedDates.at(-1),
    currentMatchday: season?.currentMatchday,
    totalMatches: matches.length,
    playedMatches: matches.filter(match => match.status && FINAL_STATUSES.has(match.status)).length,
  };
}

function mapApiScorer(apiScorer: ApiScorer): WorldCupScorer {
  return {
    playerId: apiScorer.player?.id,
    playerName: apiScorer.player?.name ?? 'Jugador por confirmar',
    teamName: getTeamName(apiScorer.team, 'Selección por confirmar'),
    teamShortName: apiScorer.team?.shortName,
    teamTla: apiScorer.team?.tla,
    teamCrest: apiScorer.team?.crest ?? null,
    goals: apiScorer.goals ?? 0,
    assists: apiScorer.assists,
  };
}

function addGroupTeam(group: GroupTeam[], name: string, crest: string | null) {
  if (group.some(team => normalizeName(team.name) === normalizeName(name))) return;
  group.push({ name, flag: '', crest });
}

export function calculateGroupStandings(
  matches: Match[],
  groups: Record<string, GroupTeam[]> = buildGroupsFromMatches(matches),
): Record<string, StandingRow[]> {
  const standings: Record<string, Map<string, StandingRow>> = {};

  for (const [groupName, teams] of Object.entries(groups)) {
    if (!groupName.startsWith('Grupo ')) continue;

    standings[groupName] ??= new Map();
    for (const team of teams) {
      getStandingRow(standings[groupName], team.name);
    }
  }

  for (const match of matches) {
    if (!match.group.startsWith('Grupo ')) continue;
    if (!match.status || !FINAL_STATUSES.has(match.status)) continue;
    if (match.score?.home == null || match.score.away == null) continue;

    standings[match.group] ??= new Map();
    const group = standings[match.group];
    const home = getStandingRow(group, match.homeTeam);
    const away = getStandingRow(group, match.awayTeam);

    home.played += 1;
    away.played += 1;
    home.goalsFor += match.score.home;
    home.goalsAgainst += match.score.away;
    away.goalsFor += match.score.away;
    away.goalsAgainst += match.score.home;

    if (match.score.home > match.score.away) {
      home.won += 1;
      away.lost += 1;
      home.points += 3;
    } else if (match.score.home < match.score.away) {
      away.won += 1;
      home.lost += 1;
      away.points += 3;
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
    }

    home.goalDifference = home.goalsFor - home.goalsAgainst;
    away.goalDifference = away.goalsFor - away.goalsAgainst;
  }

  return Object.fromEntries(
    Object.entries(standings).map(([group, rows]) => [
      group,
      Array.from(rows.values()).sort((a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        a.team.localeCompare(b.team),
      ),
    ]),
  );
}

function getStandingRow(group: Map<string, StandingRow>, team: string): StandingRow {
  const existing = group.get(team);
  if (existing) return existing;

  const row: StandingRow = {
    team,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  };
  group.set(team, row);
  return row;
}

function readCache(): CachedWorldCupData | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedWorldCupData;
    if (!cached.matches?.length || cached.expiresAt <= Date.now()) return null;
    return cached;
  } catch {
    return null;
  }
}

function writeCache(data: CachedWorldCupData) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // localStorage can be unavailable in private mode or quota-limited browsers.
  }
}

function readScorersCache(): CachedWorldCupScorers | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(SCORERS_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedWorldCupScorers;
    if (!Array.isArray(cached.scorers) || cached.expiresAt <= Date.now()) return null;
    return cached;
  } catch {
    return null;
  }
}

function writeScorersCache(data: CachedWorldCupScorers) {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(SCORERS_CACHE_KEY, JSON.stringify(data));
  } catch {
    // localStorage can be unavailable in private mode or quota-limited browsers.
  }
}

function getCacheExpiresAt(now: number, matches: ApiMatch[]): number {
  const hasLiveApiMatch = matches.some(match => LIVE_STATUSES.has(match.status));
  if (hasLiveApiMatch) return now + LIVE_CACHE_MS;

  const tomorrow = new Date(now);
  tomorrow.setHours(24, 0, 0, 0);
  return Math.min(now + DEFAULT_CACHE_MS, tomorrow.getTime());
}

function formatArgentinaDate(utcDate: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ARGENTINA_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(utcDate));

  const year = parts.find(part => part.type === 'year')?.value ?? '2026';
  const month = parts.find(part => part.type === 'month')?.value ?? '01';
  const day = parts.find(part => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

function formatArgentinaTime(utcDate: string): string {
  return new Intl.DateTimeFormat('es-AR', {
    timeZone: ARGENTINA_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(utcDate));
}

function normalizeName(name?: string | null): string {
  return (name ?? '').toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, '');
}
