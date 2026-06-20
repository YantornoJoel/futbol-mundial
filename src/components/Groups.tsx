import fallbackGroups from '../data/groups';
import type { StandingRow } from '../services/footballData';
import type { GroupTeam } from '../types';
import { groupColor } from '../utils/colors';
import { teamEs } from '../utils/format';
import { flagFor } from '../utils/flags';

interface Props {
  groups?: Record<string, GroupTeam[]>;
  standings?: Record<string, StandingRow[]>;
}

function normalizeName(name: string) {
  return name.toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, '');
}

function emptyStanding(team: string): StandingRow {
  return {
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
}

function sortStandingRows(rows: StandingRow[]) {
  return [...rows].sort((a, b) =>
    b.points - a.points ||
    b.goalDifference - a.goalDifference ||
    b.goalsFor - a.goalsFor ||
    teamEs(a.team).localeCompare(teamEs(b.team), 'es'),
  );
}

export default function Groups({ groups = fallbackGroups, standings = {} }: Props) {
  return (
    <section className="groups-section">
      <div className="groups-pill">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
        </svg>
        Fase de grupos
      </div>
      <h2 className="champions-title">Grupos del Mundial</h2>
      <p className="champions-subtitle">Tabla de puntos por zona, conectada al fixture disponible</p>

      <div className="groups-grid">
        {Object.entries(groups).map(([name, teams]) => {
          const color = groupColor(name);
          const rows = sortStandingRows(standings[name] ?? teams.map(team => emptyStanding(team.name)));
          const teamsByName = new Map(teams.map(team => [normalizeName(team.name), team]));

          return (
            <div key={name} className="group-card" style={{ ['--group-color' as never]: color }}>
              <div className="group-card-top" />
              <div className="group-card-header">
                <span className="group-letter" style={{ background: color }}>
                  {name.replace('Grupo ', '')}
                </span>
                <span className="group-card-name">{name}</span>
              </div>

              <div className="group-standings-wrap">
                <table className="group-standings" aria-label={`Tabla de posiciones de ${name}`}>
                  <thead>
                    <tr>
                      <th scope="col">Equipo</th>
                      <th scope="col"><abbr title="Puntos">Pts</abbr></th>
                      <th scope="col"><abbr title="Goles a favor">GF</abbr></th>
                      <th scope="col"><abbr title="Goles en contra">GC</abbr></th>
                      <th scope="col"><abbr title="Perdidos">P</abbr></th>
                      <th scope="col"><abbr title="Empatados">E</abbr></th>
                      <th scope="col"><abbr title="Ganados">G</abbr></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(row => {
                      const team = teamsByName.get(normalizeName(row.team));
                      const flag = team?.crest ?? flagFor(row.team);

                      return (
                        <tr key={row.team}>
                          <th scope="row" className="group-team-cell">
                            {flag
                              ? <img src={flag} alt="" className="gt-flag" />
                              : <span className="gt-flag-fallback">{team?.flag}</span>}
                            <span className="gt-name">{teamEs(row.team)}</span>
                          </th>
                          <td className="standings-number standings-points">{row.points}</td>
                          <td className="standings-number">{row.goalsFor}</td>
                          <td className="standings-number">{row.goalsAgainst}</td>
                          <td className="standings-number">{row.lost}</td>
                          <td className="standings-number">{row.drawn}</td>
                          <td className="standings-number">{row.won}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
