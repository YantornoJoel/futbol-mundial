import { useMemo, useState, useSyncExternalStore } from 'react';
import Header from './components/Header';
import Filters from './components/Filters';
import type { TeamOption } from './components/Filters';
import MatchCard from './components/MatchCard';
import Champions from './components/Champions';
import Groups from './components/Groups';
import Pagination from './components/Pagination';
import Footer from './components/Footer';
import matches from './data/matches';
import { teamCode, teamEs } from './utils/format';
import { flagFor } from './utils/flags';
import { FEATURED_TEAMS, ALL_GROUPS } from './utils/featured';
import './App.css';

const DESKTOP_PAGE_SIZE = 30;
const MOBILE_PAGE_SIZE = 24;
const MOBILE_BREAKPOINT_QUERY = '(max-width: 720px)';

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

function compareMatches(a: typeof matches[number], b: typeof matches[number]) {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.timeArgentina !== b.timeArgentina) return a.timeArgentina < b.timeArgentina ? -1 : 1;
  return a.id - b.id;
}

function App() {
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const isMobile = useSyncExternalStore(subscribeToMobileBreakpoint, getIsMobile, () => false);

  const teamOptions: TeamOption[] = useMemo(() => {
    return FEATURED_TEAMS.map(original => {
      const flag = flagFor(original);
      return {
        original,
        name: teamEs(original),
        code: teamCode(original, flag),
        flag,
      };
    });
  }, []);

  const sorted = useMemo(() => [...matches].sort(compareMatches), []);

  const availableDates = useMemo(() => {
    const set = new Set(sorted.map(m => m.date));
    return Array.from(set).sort();
  }, [sorted]);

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
        <Filters
          teams={teamOptions}
          selectedTeam={selectedTeam}
          onSelectTeam={handleTeamChange}
          groups={ALL_GROUPS}
          selectedGroup={selectedGroup}
          onSelectGroup={handleGroupChange}
          availableDates={availableDates}
          selectedDate={selectedDate}
          onSelectDate={handleDateChange}
        />

        <div id="matches-anchor" className="results-count">
          <span className="bar" />
          Mostrando <strong>{pageItems.length}</strong> de <strong>{filtered.length}</strong> partidos
        </div>

        <div className="matches-grid">
          {pageItems.map(m => (
            <MatchCard key={m.id} match={m} />
          ))}
        </div>

        <Pagination page={currentPage} totalPages={totalPages} onChange={handlePageChange} />

        <Groups />
        <Champions />
      </main>

      <Footer />
    </div>
  );
}

export default App;
