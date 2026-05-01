import fallbackGroups from '../data/groups';
import type { GroupTeam } from '../types';
import { groupColor } from '../utils/colors';
import { teamEs } from '../utils/format';
import { flagFor } from '../utils/flags';

interface Props {
  groups?: Record<string, GroupTeam[]>;
}

export default function Groups({ groups = fallbackGroups }: Props) {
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
      <p className="champions-subtitle">Las 12 zonas de la primera fase</p>

      <div className="groups-grid">
        {Object.entries(groups).map(([name, teams]) => {
          const color = groupColor(name);
          return (
            <div key={name} className="group-card" style={{ ['--group-color' as never]: color }}>
              <div className="group-card-top" />
              <div className="group-card-header">
                <span className="group-letter" style={{ background: color }}>
                  {name.replace('Grupo ', '')}
                </span>
                <span className="group-card-name">{name}</span>
              </div>
              <ul className="group-team-list">
                {teams.map(t => {
                  const flag = t.crest ?? flagFor(t.name);
                  return (
                    <li key={t.name} className="group-team-row">
                      {flag
                        ? <img src={flag} alt="" className="gt-flag" />
                        : <span className="gt-flag-fallback">{t.flag}</span>
                      }
                      <span className="gt-name">{teamEs(t.name)}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
