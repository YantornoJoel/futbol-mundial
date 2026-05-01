export type MatchStatus =
  | 'SCHEDULED'
  | 'TIMED'
  | 'IN_PLAY'
  | 'PAUSED'
  | 'LIVE'
  | 'FINISHED'
  | 'POSTPONED'
  | 'SUSPENDED'
  | 'CANCELLED'
  | 'AWARDED';

export type MatchDataSource = 'local' | 'api';

export interface MatchScore {
  home: number | null;
  away: number | null;
}

export interface Match {
  id: number;
  apiId?: number;
  date: string;
  timeArgentina: string;
  homeTeam: string;
  homeFlag: string | null;
  awayTeam: string;
  awayFlag: string | null;
  stadium: string;
  group: string;
  status?: MatchStatus;
  score?: MatchScore;
  matchday?: number;
  stage?: string;
  lastUpdated?: string;
  source?: MatchDataSource;
}

export interface WorldCupMetadata {
  startDate?: string;
  endDate?: string;
  currentMatchday?: number;
  totalMatches: number;
  playedMatches: number;
}

export interface WorldCupScorer {
  playerId?: number;
  playerName: string;
  teamName: string;
  teamShortName?: string;
  teamTla?: string;
  teamCrest?: string | null;
  goals: number;
  assists?: number | null;
}

export interface GroupTeam {
  name: string;
  flag: string;
  crest?: string | null;
  tla?: string | null;
}

export interface Champion {
  name: string;
  code: string;
  titles: number;
  years: number[];
}
