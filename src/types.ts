export interface Match {
  id: number;
  date: string;
  timeArgentina: string;
  homeTeam: string;
  homeFlag: string | null;
  awayTeam: string;
  awayFlag: string | null;
  stadium: string;
  group: string;
}

export interface GroupTeam {
  name: string;
  flag: string;
}

export interface Champion {
  name: string;
  code: string;
  titles: number;
  years: number[];
}
