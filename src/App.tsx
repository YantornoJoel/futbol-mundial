import { useMemo, useState, useSyncExternalStore } from 'react';
import Header from './components/Header';
import Filters from './components/Filters';
import type { TeamOption } from './components/Filters';
import MatchCard from './components/MatchCard';
import MatchDetailModal from './components/MatchDetailModal';
import WorldCupStats from './components/WorldCupStats';
import TopScorers from './components/TopScorers';
import Champions from './components/Champions';
import Groups from './components/Groups';
import Pagination from './components/Pagination';
import Footer from './components/Footer';
import { useWorldCupData } from './hooks/useWorldCupData';
import { calculateGroupStandings } from './services/footballData';
import type { Match } from './types';
import { teamCode, teamEs } from './utils/format';
import { FEATURED_TEAMS, ALL_GROUPS } from './utils/featured';
import './App.css';

const DESKTOP_PAGE_SIZE = 30;
const MOBILE_PAGE_SIZE = 24;
const MOBILE_BREAKPOINT_QUERY = '(max-width: 720px)';
const PLAYED_STATUSES = new Set(['FINISHED', 'AWARDED']);

const formatArgentinaDateTime = (date: string | number | Date) =>
  new Date(date).toLocaleString('es-AR', {
    hour12: false,
  });

const getIsMobile = () =>
  typeof window !== 'undefined' && window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches;

const subscribeToMobileBreakpoint = (callback: () => void) => {
  if (typeof window === 'undefined') return () => {};

  const mediaQuery = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
  mediaQuery.addEventListener('change', callback);

  return () => {
    mediaQuery.removeEventListener('change', callback);
  };
};

function compareMatches(a: Match, b: Match) {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.timeArgentina !== b.timeArgentina) return a.timeArgentina < b.timeArgentina ? -1 : 1;
  return a.id - b.id;
}

function App() {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [page, setPage] = useState(1);
  const isMobile = useSyncExternalStore(subscribeToMobileBreakpoint, getIsMobile, () => false);
  const {
    matches,
    groups,
    metadata,
    source,
    loading,
    error,
    fetchedAt,
    scorers,
    scorersSource,
    scorersLoading,
    scorersError,
    scorersFetchedAt,
  } = useWorldCupData();

  const flagByTeam = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const match of matches) {
      if (!map.has(match.homeTeam)) map.set(match.homeTeam, match.homeFlag);
      if (!map.has(match.awayTeam)) map.set(match.awayTeam, match.awayFlag);
    }
    return map;
  }, [matches]);

  const teamOptions: TeamOption[] = useMemo(() => {
    const availableTeams = new Set(matches.flatMap(match => [match.homeTeam, match.awayTeam]));
    return FEATURED_TEAMS.filter(team => availableTeams.has(team)).map(original => {
      const flag = flagByTeam.get(original) ?? null;
      return {
        original,
        name: teamEs(original),
        code: teamCode(original, flag),
        flag,
      };
    });
  }, [flagByTeam, matches]);

  const sorted = useMemo(() => [...matches].sort(compareMatches), [matches]);

  const nextMatch = useMemo(() => {
    return sorted.find(match => !match.status || !PLAYED_STATUSES.has(match.status)) ?? null;
  }, [sorted]);

  const nextMatchCount = useMemo(() => {
    if (!nextMatch) return 0;
    return sorted.filter(match => match.date === nextMatch.date).length;
  }, [nextMatch, sorted]);

  const availableDates = useMemo(() => {
    const set = new Set(sorted.map(m => m.date));
    return Array.from(set).sort();
  }, [sorted]);

  const availableGroups = useMemo(() => {
    const dynamicGroups = Object.keys(groups);
    return dynamicGroups.length > 0 ? dynamicGroups : ALL_GROUPS;
  }, [groups]);

  const standings = useMemo(() => calculateGroupStandings(matches, groups), [groups, matches]);

  const filtered = useMemo(() => {
    return sorted.filter(m => {
      if (selectedDate && m.date !== selectedDate) return false;
      if (selectedTeam && m.homeTeam !== selectedTeam && m.awayTeam !== selectedTeam) return false;
      if (selectedGroup && m.group !== selectedGroup) return false;
      return true;
    });
  }, [sorted, selectedTeam, selectedGroup, selectedDate]);

  const pageSize = isMobile ? MOBILE_PAGE_SIZE : DESKTOP_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [currentPage, filtered, pageSize]);

  const handleTeamChange = (team: string | null) => {
    setSelectedTeam(team);
    setPage(1);
  };

  const handleGroupChange = (group: string | null) => {
    setSelectedGroup(group);
    setPage(1);
  };

  const handleDateChange = (date: string | null) => {
    setSelectedDate(date);
    setPage(1);
  };

  const handlePageChange = (next: number) => {
    setPage(next);
    document.getElementById('matches-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="app">
      <Header />

      <main className="container">
        <WorldCupStats
          metadata={metadata}
          nextMatch={nextMatch}
          nextMatchCount={nextMatchCount}
          source={source}
        />

        <Filters
          teams={teamOptions}
          selectedTeam={selectedTeam}
          onSelectTeam={handleTeamChange}
          groups={availableGroups}
          selectedGroup={selectedGroup}
          onSelectGroup={handleGroupChange}
          availableDates={availableDates}
          selectedDate={selectedDate}
          onSelectDate={handleDateChange}
        />

        <div className="data-source-card">
          <div>
            <strong>{source === 'api' ? 'Datos conectados a la API' : 'Datos locales de respaldo'}</strong>
            <span>
              {source === 'api'
                ? `Fixture actualizado${fetchedAt ? `: ${formatArgentinaDateTime(fetchedAt)}` : ''}`
                : 'Se usa el JSON local porque falta token, fallo la API o no hay cache vigente.'}
            </span>
            {loading && <span>Cargando football-data.org...</span>}
            {error && <span className="source-warning">{error}</span>}
          </div>
          {source === 'api' && <p>Datos provistos por football-data.org</p>}
        </div>

        <div id="matches-anchor" className="results-count">
          <span className="bar" />
          Mostrando <strong>{pageItems.length}</strong> de <strong>{filtered.length}</strong> partidos
        </div>

        <div className="matches-grid">
          {pageItems.map(m => (
            <MatchCard key={m.id} match={m} onOpenDetail={setSelectedMatch} />
          ))}
        </div>

        <MatchDetailModal match={selectedMatch} open={selectedMatch !== null} onClose={() => setSelectedMatch(null)} />

        <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />

        <Groups groups={groups} standings={standings} />
        <TopScorers
          scorers={scorers}
          source={scorersSource}
          loading={scorersLoading}
          error={scorersError}
          fetchedAt={scorersFetchedAt}
        />
        <Champions />
      </main>

      <Footer />
    </div>
  );
}

export default App;
