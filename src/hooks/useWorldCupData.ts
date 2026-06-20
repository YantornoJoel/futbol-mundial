import { useEffect, useState } from 'react';
import {
  getLocalWorldCupData,
  getLocalWorldCupScorers,
  getWorldCupData,
  getWorldCupScorers,
  canUseFootballDataApi,
  hasLiveMatch,
  type WorldCupData,
  type WorldCupScorersData,
} from '../services/footballData';

const LIVE_POLLING_MS = 60 * 1000;

export function useWorldCupData() {
  const [data, setData] = useState<WorldCupData>(() => getLocalWorldCupData());
  const [scorersData, setScorersData] = useState<WorldCupScorersData>(() => getLocalWorldCupScorers());
  const [loading, setLoading] = useState(() => canUseFootballDataApi());
  const [scorersLoading, setScorersLoading] = useState(() => canUseFootballDataApi());

  useEffect(() => {
    let cancelled = false;

    const load = async (forceRefresh = false) => {
      if (!canUseFootballDataApi()) {
        setLoading(false);
        setData(getLocalWorldCupData('No hay token de football-data.org configurado.'));
        setScorersLoading(false);
        setScorersData(getLocalWorldCupScorers('No hay token de football-data.org configurado.'));
        return;
      }

      setLoading(true);
      const nextData = await getWorldCupData({ forceRefresh });
      if (!cancelled) {
        setData(nextData);
        setLoading(false);
      }
    };

    const loadScorers = async () => {
      if (!canUseFootballDataApi()) return;

      setScorersLoading(true);
      const nextScorers = await getWorldCupScorers();
      if (!cancelled) {
        setScorersData(nextScorers);
        setScorersLoading(false);
      }
    };

    void load();
    void loadScorers();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (data.source !== 'api' || !hasLiveMatch(data.matches)) return;

    const timer = window.setInterval(() => {
      void getWorldCupData({ forceRefresh: true }).then(nextData => {
        setData(nextData);
      });
    }, LIVE_POLLING_MS);

    return () => window.clearInterval(timer);
  }, [data.matches, data.source]);

  return {
    ...data,
    loading,
    scorers: scorersData.scorers,
    scorersSource: scorersData.source,
    scorersFetchedAt: scorersData.fetchedAt,
    scorersError: scorersData.error,
    scorersLoading,
  };
}
