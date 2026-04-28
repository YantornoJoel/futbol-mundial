import { useState } from 'react';
import DatePickerModal from './DatePickerModal';
import { formatLong } from '../utils/format';

interface TeamOption {
  name: string;       // Spanish display name
  original: string;   // English original (used as filter key)
  code: string;
  flag: string | null;
}

interface Props {
  teams: TeamOption[];
  selectedTeam: string | null;
  onSelectTeam: (team: string | null) => void;
  groups: string[];
  selectedGroup: string | null;
  onSelectGroup: (group: string | null) => void;
  availableDates: string[];
  selectedDate: string | null;
  onSelectDate: (date: string | null) => void;
}

export default function Filters({
  teams, selectedTeam, onSelectTeam,
  groups, selectedGroup, onSelectGroup,
  availableDates, selectedDate, onSelectDate,
}: Props) {
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <section className={`filters ${collapsed ? 'collapsed' : ''}`}>
      <div className="filters-header">
        <span className="filters-icon">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
        </span>
        <h2>Filtros</h2>
        <button
          className="filters-toggle"
          onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expandir filtros' : 'Achicar filtros'}
          title={collapsed ? 'Expandir filtros' : 'Achicar filtros'}
        >
          {collapsed ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="18 15 12 9 6 15" />
            </svg>
          )}
        </button>
      </div>

      {!collapsed && (
      <>

      <div className="filter-group">
        <div className="filter-label">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span>Filtrar por selección</span>
        </div>
        <div className="chip-row">
          <button
            className={`chip chip-team ${selectedTeam === null ? 'active' : ''}`}
            onClick={() => onSelectTeam(null)}
          >
            Todas las selecciones
          </button>
          {teams.map(t => (
            <button
              key={t.original}
              className={`chip chip-team ${selectedTeam === t.original ? 'active' : ''}`}
              onClick={() => onSelectTeam(t.original)}
              title={t.name}
            >
              {t.flag && <img src={t.flag} alt="" className="chip-flag" />}
              <span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
          </svg>
          <span>Filtrar por grupo</span>
        </div>
        <div className="chip-row">
          <button
            className={`chip chip-group ${selectedGroup === null ? 'active' : ''}`}
            onClick={() => onSelectGroup(null)}
          >
            Todos los grupos
          </button>
          {groups.map(g => (
            <button
              key={g}
              className={`chip chip-group ${selectedGroup === g ? 'active' : ''}`}
              onClick={() => onSelectGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <div className="filter-label">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span>Filtrar por fecha</span>
        </div>
        <div className="date-row">
          <button className="date-button" onClick={() => setCalendarOpen(true)}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span style={{ textTransform: 'capitalize' }}>
              {selectedDate ? formatLong(selectedDate) : 'Seleccionar fecha'}
            </span>
          </button>
          {selectedDate && (
            <button className="chip" onClick={() => onSelectDate(null)}>Todos los días</button>
          )}
        </div>
      </div>

      <DatePickerModal
        open={calendarOpen}
        onClose={() => setCalendarOpen(false)}
        availableDates={availableDates}
        selectedDate={selectedDate}
        onSelect={onSelectDate}
      />
      </>
      )}
    </section>
  );
}

export type { TeamOption };
